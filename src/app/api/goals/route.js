import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const goals = await prisma.goal.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(goals.map(g => ({
      ...g,
      keyResults: g.keyResults ? JSON.parse(g.keyResults) : [],
    })));
  } catch (error) {
    console.error('Goals GET error:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const goal = await prisma.goal.create({
      data: {
        title: data.title,
        description: data.description || null,
        category: data.category || 'personal',
        targetDate: data.targetDate || null,
        keyResults: data.keyResults ? JSON.stringify(data.keyResults) : null,
      },
    });

    // Award XP for creating a goal
    await prisma.userStats.upsert({
      where: { id: 'default' },
      update: { totalXP: { increment: 5 } },
      create: { id: 'default', totalXP: 5 },
    });

    return NextResponse.json({
      ...goal,
      keyResults: goal.keyResults ? JSON.parse(goal.keyResults) : [],
    }, { status: 201 });
  } catch (error) {
    console.error('Goals POST error:', error);
    return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const { id, ...updateData } = data;

    if (updateData.keyResults && typeof updateData.keyResults !== 'string') {
      updateData.keyResults = JSON.stringify(updateData.keyResults);
    }

    // Handle goal completion
    if (updateData.status === 'completed') {
      await prisma.userStats.upsert({
        where: { id: 'default' },
        update: { totalXP: { increment: 50 } },
        create: { id: 'default', totalXP: 50 },
      });
    }

    const goal = await prisma.goal.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      ...goal,
      keyResults: goal.keyResults ? JSON.parse(goal.keyResults) : [],
    });
  } catch (error) {
    console.error('Goals PUT error:', error);
    return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    await prisma.goal.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Goals DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete goal' }, { status: 500 });
  }
}
