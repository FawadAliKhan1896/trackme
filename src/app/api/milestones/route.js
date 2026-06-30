import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const milestones = await prisma.milestone.findMany({
      orderBy: [{ status: 'asc' }, { deadline: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json(milestones);
  } catch (error) {
    console.error('Milestones GET error:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const milestone = await prisma.milestone.create({
      data: {
        title: data.title,
        description: data.description || null,
        deadline: data.deadline || null,
        goalId: data.goalId || null,
        priority: data.priority || 'medium',
      },
    });
    return NextResponse.json(milestone, { status: 201 });
  } catch (error) {
    console.error('Milestones POST error:', error);
    return NextResponse.json({ error: 'Failed to create milestone' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const { id, ...updateData } = data;

    if (updateData.status === 'completed') {
      updateData.completedAt = new Date();
      
      await prisma.userStats.upsert({
        where: { id: 'default' },
        update: { totalXP: { increment: 30 } },
        create: { id: 'default', totalXP: 30 },
      });
    }

    const milestone = await prisma.milestone.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json(milestone);
  } catch (error) {
    console.error('Milestones PUT error:', error);
    return NextResponse.json({ error: 'Failed to update milestone' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    await prisma.milestone.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Milestones DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete milestone' }, { status: 500 });
  }
}
