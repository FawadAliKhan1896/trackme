import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { format } from 'date-fns';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const priority = searchParams.get('priority');
    const date = searchParams.get('date');

    const where = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (priority) where.priority = priority;
    if (date) where.dueDate = date;

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error('Tasks GET error:', error);
    return NextResponse.json([], { status: 200 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description || null,
        priority: data.priority || 'medium',
        category: data.category || 'general',
        dueDate: data.dueDate || null,
        dueTime: data.dueTime || null,
        isRecurring: data.isRecurring || false,
        recurType: data.recurType || null,
        subtasks: data.subtasks ? JSON.stringify(data.subtasks) : null,
      },
    });

    // Update daily log
    const today = format(new Date(), 'yyyy-MM-dd');
    await prisma.dailyLog.upsert({
      where: { date: today },
      update: { tasksCreated: { increment: 1 } },
      create: { date: today, tasksCreated: 1 },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Tasks POST error:', error);
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const data = await request.json();
    const { id, ...updateData } = data;

    if (updateData.subtasks && typeof updateData.subtasks !== 'string') {
      updateData.subtasks = JSON.stringify(updateData.subtasks);
    }

    // Handle completion
    if (updateData.status === 'completed') {
      updateData.completedAt = new Date();
      
      // Update stats
      const today = format(new Date(), 'yyyy-MM-dd');
      
      await prisma.userStats.upsert({
        where: { id: 'default' },
        update: {
          totalTasksDone: { increment: 1 },
          totalXP: { increment: 15 },
          lastActiveDate: today,
        },
        create: {
          id: 'default',
          totalTasksDone: 1,
          totalXP: 15,
          lastActiveDate: today,
        },
      });

      await prisma.dailyLog.upsert({
        where: { date: today },
        update: { tasksCompleted: { increment: 1 } },
        create: { date: today, tasksCompleted: 1 },
      });

      // Update streak
      const stats = await prisma.userStats.findUnique({ where: { id: 'default' } });
      if (stats) {
        const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
        let newStreak = stats.currentStreak;
        if (stats.lastActiveDate === yesterday || stats.lastActiveDate === today) {
          if (stats.lastActiveDate === yesterday) newStreak += 1;
        } else {
          newStreak = 1;
        }
        await prisma.userStats.update({
          where: { id: 'default' },
          data: {
            currentStreak: newStreak,
            longestStreak: Math.max(newStreak, stats.longestStreak),
            lastActiveDate: today,
          },
        });
      }
    } else if (updateData.status === 'pending') {
      updateData.completedAt = null;
    }

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('Tasks PUT error:', error);
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id === 'completed') {
      await prisma.task.deleteMany({ where: { status: 'completed' } });
    } else {
      await prisma.task.delete({ where: { id } });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Tasks DELETE error:', error);
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
  }
}
