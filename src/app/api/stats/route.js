import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    let stats = await prisma.userStats.findUnique({ where: { id: 'default' } });
    if (!stats) {
      stats = await prisma.userStats.create({
        data: { id: 'default' },
      });
    }
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Stats GET error:', error);
    return NextResponse.json({ 
      id: 'default', totalXP: 0, level: 1, currentStreak: 0, 
      longestStreak: 0, totalTasksDone: 0, totalTimeTracked: 0 
    });
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const stats = await prisma.userStats.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', ...data },
    });
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Stats PUT error:', error);
    return NextResponse.json({ error: 'Failed to update stats' }, { status: 500 });
  }
}
