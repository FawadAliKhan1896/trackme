import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const achievements = await prisma.achievement.findMany({
      orderBy: { unlockedAt: 'desc' },
    });
    return NextResponse.json(achievements);
  } catch (error) {
    console.error('Achievements GET error:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    
    // Check if already unlocked
    const existing = await prisma.achievement.findUnique({
      where: { key: data.key },
    });
    if (existing) {
      return NextResponse.json(existing);
    }

    const achievement = await prisma.achievement.create({
      data: { key: data.key },
    });

    // Award XP for the achievement
    if (data.xp) {
      await prisma.userStats.upsert({
        where: { id: 'default' },
        update: { totalXP: { increment: data.xp } },
        create: { id: 'default', totalXP: data.xp },
      });
    }

    return NextResponse.json(achievement, { status: 201 });
  } catch (error) {
    console.error('Achievements POST error:', error);
    return NextResponse.json({ error: 'Failed to unlock achievement' }, { status: 500 });
  }
}
