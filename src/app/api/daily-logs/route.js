import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const logs = await prisma.dailyLog.findMany({
      orderBy: { date: 'desc' },
      take: 90,
    });
    return NextResponse.json(logs);
  } catch (error) {
    console.error('Daily logs GET error:', error);
    return NextResponse.json([]);
  }
}
