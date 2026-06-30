import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { format } from 'date-fns';

export async function GET() {
  try {
    const sessions = await prisma.timerSession.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Timer GET error:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const session = await prisma.timerSession.create({
      data: {
        activity: data.activity,
        category: data.category || 'general',
        duration: data.duration,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
      },
    });

    // Update stats
    const today = format(new Date(), 'yyyy-MM-dd');
    await prisma.userStats.upsert({
      where: { id: 'default' },
      update: {
        totalTimeTracked: { increment: data.duration },
        totalXP: { increment: Math.floor(data.duration / 60) }, // 1 XP per minute
        lastActiveDate: today,
      },
      create: {
        id: 'default',
        totalTimeTracked: data.duration,
        totalXP: Math.floor(data.duration / 60),
        lastActiveDate: today,
      },
    });

    // Update daily log
    await prisma.dailyLog.upsert({
      where: { date: today },
      update: { timeTracked: { increment: data.duration } },
      create: { date: today, timeTracked: data.duration },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error('Timer POST error:', error);
    return NextResponse.json({ error: 'Failed to save session' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    await prisma.timerSession.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Timer DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete session' }, { status: 500 });
  }
}
