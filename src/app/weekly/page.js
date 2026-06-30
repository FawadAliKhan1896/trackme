'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { getWeekDays, getCategoryById, addDays, subDays, format, startOfWeek } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';
import { isToday } from 'date-fns';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function WeeklyPage() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const days = getWeekDays(weekStart);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (e) { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  function getTasksForDay(date) {
    const dateStr = format(date, 'yyyy-MM-dd');
    return tasks.filter(t => t.dueDate === dateStr);
  }

  async function toggleTask(task) {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: task.id, status: newStatus }),
      });
      if (newStatus === 'completed') {
        addToast({ type: 'success', title: 'Done!', message: task.title });
      }
      fetchTasks();
    } catch (e) { /* ignore */ }
  }

  const totalWeekTasks = days.reduce((sum, day) => sum + getTasksForDay(day).length, 0);
  const completedWeekTasks = days.reduce((sum, day) => sum + getTasksForDay(day).filter(t => t.status === 'completed').length, 0);
  const weekPercent = totalWeekTasks > 0 ? Math.round((completedWeekTasks / totalWeekTasks) * 100) : 0;

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Weekly Planner</h1>
            <p className="page-subtitle">
              {format(days[0], 'MMM d')} — {format(days[6], 'MMM d, yyyy')} • {completedWeekTasks}/{totalWeekTasks} tasks ({weekPercent}%)
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setWeekStart(d => subDays(d, 7))}>← Prev</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}>Today</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setWeekStart(d => addDays(d, 7))}>Next →</button>
          </div>
        </motion.div>

        {/* Week progress */}
        <motion.div variants={item} style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="progress-label">
            <span className="progress-label-text">Week Completion</span>
            <span className="progress-label-value">{weekPercent}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${weekPercent}%` }} />
          </div>
        </motion.div>

        {loading ? (
          <div className="empty-state"><div className="empty-state-icon animate-float">...</div></div>
        ) : (
          <motion.div className="week-grid" variants={container}>
            {days.map(day => {
              const dayTasks = getTasksForDay(day);
              const today = isToday(day);
              return (
                <motion.div
                  key={day.toISOString()}
                  className={`day-column ${today ? 'today' : ''}`}
                  variants={item}
                >
                  <div className="day-header">
                    <div className="day-name">{format(day, 'EEE')}</div>
                    <div className="day-number" style={today ? { color: 'var(--accent-primary)' } : {}}>{format(day, 'd')}</div>
                  </div>
                  <div className="day-tasks">
                    {dayTasks.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: 'var(--space-lg) 0', color: 'var(--text-tertiary)', fontSize: 'var(--text-xs)' }}>
                        No tasks
                      </div>
                    ) : (
                      dayTasks.map(task => {
                        const cat = getCategoryById(task.category);
                        return (
                          <div
                            key={task.id}
                            className={`day-task-chip ${task.status === 'completed' ? 'completed' : ''}`}
                            onClick={() => toggleTask(task)}
                            title={task.title}
                          >
                            <span className="truncate" style={{ flex: 1 }}>{task.title}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div style={{ marginTop: 'auto', paddingTop: 'var(--space-sm)', borderTop: '1px solid var(--border-primary)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', textAlign: 'center' }}>
                    {dayTasks.filter(t => t.status === 'completed').length}/{dayTasks.length}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        <motion.div variants={item} style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          <strong>Tip:</strong> Set due dates on your tasks to see them appear in the weekly planner. Go to the Tasks page to assign dates.
        </motion.div>
      </motion.div>
    </div>
  );
}
