'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { getDailyQuote, formatDuration, calculateLevel, getCategoryById } from '@/lib/utils';

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [todayTasks, setTodayTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/stats').then(r => r.json()),
      fetch('/api/tasks').then(r => r.json()),
      fetch('/api/goals').then(r => r.json()),
      fetch('/api/milestones').then(r => r.json()),
    ]).then(([s, t, g, m]) => {
      setStats(s);
      setTodayTasks(t);
      setGoals(g);
      setMilestones(m);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-state-icon animate-float">...</div>
          <div className="empty-state-title">Loading your dashboard...</div>
        </div>
      </div>
    );
  }

  const completedTasks = todayTasks.filter(t => t.status === 'completed').length;
  const totalTasks = todayTasks.length;
  const completionPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const activeGoals = goals.filter(g => g.status === 'in_progress' || g.status === 'not_started');
  const upcomingMilestones = milestones.filter(m => m.status === 'pending').slice(0, 3);
  const levelInfo = calculateLevel(stats?.totalXP || 0);
  const circumference = 2 * Math.PI * 75;
  const offset = circumference - (completionPercent / 100) * circumference;

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Here&apos;s your productivity overview for today</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={item} className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-icon purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
            </div>
            <div className="stat-card-value">{completedTasks}/{totalTasks}</div>
            <div className="stat-card-label">Tasks Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            </div>
            <div className="stat-card-value">{stats?.currentStreak || 0}</div>
            <div className="stat-card-label">Day Streak</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
            </div>
            <div className="stat-card-value">{activeGoals.length}</div>
            <div className="stat-card-label">Active Goals</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon yellow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div className="stat-card-value">{formatDuration(stats?.totalTimeTracked || 0)}</div>
            <div className="stat-card-label">Total Time</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon cyan">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            </div>
            <div className="stat-card-value">{stats?.totalXP || 0}</div>
            <div className="stat-card-label">Total XP</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon red">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9H4.5a2.5 2.5 0 010-5C7 4 9 7 12 7s5-3 7.5-3a2.5 2.5 0 010 5H18"/><path d="M18 15H6"/><path d="M18 9v12a2 2 0 01-2 2H8a2 2 0 01-2-2V9"/></svg>
            </div>
            <div className="stat-card-value">Lv. {levelInfo.level}</div>
            <div className="stat-card-label">Current Level</div>
          </div>
        </motion.div>

        <div className="dashboard-grid">
          {/* Progress Ring */}
          <motion.div variants={item} className="card">
            <div className="card-header">
              <span className="card-title">Today&apos;s Progress</span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                {format(new Date(), 'MMM d')}
              </span>
            </div>
            <div className="progress-ring-container" style={{ padding: 'var(--space-lg) 0' }}>
              <div className="progress-ring">
                <svg width="180" height="180" viewBox="0 0 180 180">
                  <defs>
                    <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#7c6df0" />
                      <stop offset="100%" stopColor="#6dd5fa" />
                    </linearGradient>
                  </defs>
                  <circle className="progress-ring-bg" cx="90" cy="90" r="75" />
                  <circle
                    className="progress-ring-fill"
                    cx="90" cy="90" r="75"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                  />
                </svg>
                <div className="progress-ring-text">
                  <div className="progress-ring-percent">{completionPercent}%</div>
                  <div className="progress-ring-label">Complete</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quote Card */}
          <motion.div variants={item} className="quote-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="card-header">
              <span className="card-title">Daily Motivation</span>
            </div>
            <p className="quote-text">{getDailyQuote()}</p>
          </motion.div>

          {/* Active Goals */}
          <motion.div variants={item} className="card">
            <div className="card-header">
              <span className="card-title">Active Goals</span>
              <a href="/goals" className="btn btn-ghost btn-sm">View All →</a>
            </div>
            {activeGoals.length === 0 ? (
              <div style={{ padding: 'var(--space-lg)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                No active goals yet. Set one to get started!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                {activeGoals.slice(0, 4).map(goal => (
                  <div key={goal.id}>
                    <div className="progress-label">
                      <span className="progress-label-text">{goal.title}</span>
                      <span className="progress-label-value">{goal.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-bar-fill" style={{ width: `${goal.progress}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Upcoming Milestones */}
          <motion.div variants={item} className="card">
            <div className="card-header">
              <span className="card-title">Upcoming Milestones</span>
              <a href="/milestones" className="btn btn-ghost btn-sm">View All →</a>
            </div>
            {upcomingMilestones.length === 0 ? (
              <div style={{ padding: 'var(--space-lg)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                No upcoming milestones. Create one to track your journey!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {upcomingMilestones.map(ms => (
                  <div key={ms.id} className="task-item" style={{ cursor: 'default' }}>
                    <div className="task-priority-dot" style={{ 
                      backgroundColor: ms.priority === 'high' ? 'var(--danger)' : 
                        ms.priority === 'medium' ? 'var(--warning)' : 'var(--success)' 
                    }} />
                    <div className="task-content">
                      <div className="task-title">{ms.title}</div>
                      <div className="task-meta">
                        {ms.deadline && <span>{format(new Date(ms.deadline), 'MMM d, yyyy')}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Recent Tasks */}
          <motion.div variants={item} className="card full-width">
            <div className="card-header">
              <span className="card-title">Recent Tasks</span>
              <a href="/tasks" className="btn btn-ghost btn-sm">View All →</a>
            </div>
            {todayTasks.length === 0 ? (
              <div style={{ padding: 'var(--space-lg)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                No tasks yet. Add your first task to start tracking!
              </div>
            ) : (
              <div className="task-list">
                {todayTasks.slice(0, 5).map(task => (
                  <div key={task.id} className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}>
                    <div className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}>
                      {task.status === 'completed' && '✓'}
                    </div>
                    <div className="task-content">
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        <span className="task-category-badge" style={{ borderLeftColor: getCategoryById(task.category).color, borderLeftWidth: '3px' }}>
                          {getCategoryById(task.category).label}
                        </span>
                        <span className="task-priority-dot" style={{ backgroundColor: task.priority === 'urgent' ? 'var(--danger)' : task.priority === 'high' ? '#ff9f43' : task.priority === 'medium' ? 'var(--warning)' : 'var(--success)' }} />
                        <span>{task.priority}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
