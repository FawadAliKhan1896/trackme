'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { formatDuration, getCategoryById, CATEGORIES } from '@/lib/utils';
import { format, subDays } from 'date-fns';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

const CHART_COLORS = ['#7c6df0', '#a78bfa', '#6dd5fa', '#34d399', '#fbbf24', '#f87171', '#60a5fa', '#a855f7'];

export default function AnalyticsPage() {
  const [dailyLogs, setDailyLogs] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [timeRange, setTimeRange] = useState('7');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/daily-logs').then(r => r.json()),
      fetch('/api/tasks').then(r => r.json()),
      fetch('/api/timer').then(r => r.json()),
      fetch('/api/goals').then(r => r.json()),
    ]).then(([logs, t, s, g]) => {
      setDailyLogs(logs);
      setTasks(t);
      setSessions(s);
      setGoals(g);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const days = parseInt(timeRange);
  const chartDates = [];
  for (let i = days - 1; i >= 0; i--) {
    chartDates.push(format(subDays(new Date(), i), 'yyyy-MM-dd'));
  }

  const taskCompletionData = chartDates.map(date => {
    const log = dailyLogs.find(l => l.date === date);
    return {
      date: format(new Date(date), 'MMM d'),
      completed: log?.tasksCompleted || 0,
      created: log?.tasksCreated || 0,
    };
  });

  const timeTrackingData = chartDates.map(date => {
    const log = dailyLogs.find(l => l.date === date);
    return {
      date: format(new Date(date), 'MMM d'),
      minutes: Math.round((log?.timeTracked || 0) / 60),
    };
  });

  const categoryData = CATEGORIES.map(cat => {
    const count = tasks.filter(t => t.category === cat.id).length;
    return { name: cat.label, value: count, color: cat.color };
  }).filter(c => c.value > 0);

  const timerCategoryData = CATEGORIES.map(cat => {
    const totalSeconds = sessions.filter(s => s.category === cat.id).reduce((sum, s) => sum + s.duration, 0);
    return { name: cat.label, value: Math.round(totalSeconds / 60), color: cat.color };
  }).filter(c => c.value > 0);

  const totalCompleted = tasks.filter(t => t.status === 'completed').length;
  const totalTimeMinutes = sessions.reduce((sum, s) => sum + s.duration, 0) / 60;
  const avgDailyTasks = days > 0 ? (taskCompletionData.reduce((sum, d) => sum + d.completed, 0) / days).toFixed(1) : 0;
  const completedGoals = goals.filter(g => g.status === 'completed').length;

  const customTooltipStyle = {
    backgroundColor: 'var(--bg-elevated)',
    border: '1px solid var(--border-primary)',
    borderRadius: 'var(--radius-md)',
    padding: '8px 12px',
    fontSize: 'var(--text-xs)',
    color: 'var(--text-primary)',
  };

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Analytics</h1>
            <p className="page-subtitle">Track your productivity patterns and insights</p>
          </div>
          <div className="tabs">
            {[{ v: '7', l: '7 Days' }, { v: '14', l: '14 Days' }, { v: '30', l: '30 Days' }].map(t => (
              <button key={t.v} className={`tab ${timeRange === t.v ? 'active' : ''}`} onClick={() => setTimeRange(t.v)}>{t.l}</button>
            ))}
          </div>
        </motion.div>

        {/* Summary Stats */}
        <motion.div variants={item} className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-icon purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
            </div>
            <div className="stat-card-value">{totalCompleted}</div>
            <div className="stat-card-label">Tasks Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 6l-9.5 9.5-5-5L1 18"/></svg>
            </div>
            <div className="stat-card-value">{avgDailyTasks}</div>
            <div className="stat-card-label">Avg Daily Tasks</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div className="stat-card-value">{formatDuration(Math.round(totalTimeMinutes * 60))}</div>
            <div className="stat-card-label">Total Tracked</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon yellow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
            </div>
            <div className="stat-card-value">{completedGoals}/{goals.length}</div>
            <div className="stat-card-label">Goals Completed</div>
          </div>
        </motion.div>

        {loading ? (
          <div className="empty-state"><div className="empty-state-icon animate-float">...</div></div>
        ) : (
          <div className="dashboard-grid">
            {/* Task Completion Trend */}
            <motion.div variants={item} className="chart-container">
              <div className="chart-header">
                <span className="chart-title">Task Completion Trend</span>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={taskCompletionData}>
                  <defs>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c6df0" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c6df0" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                  <XAxis dataKey="date" stroke="var(--text-tertiary)" fontSize={11} />
                  <YAxis stroke="var(--text-tertiary)" fontSize={11} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Area type="monotone" dataKey="completed" stroke="#7c6df0" fill="url(#colorCompleted)" strokeWidth={2} />
                  <Area type="monotone" dataKey="created" stroke="#a78bfa" fill="transparent" strokeWidth={1} strokeDasharray="5 5" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Time Tracking */}
            <motion.div variants={item} className="chart-container">
              <div className="chart-header">
                <span className="chart-title">Time Tracked (minutes)</span>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={timeTrackingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
                  <XAxis dataKey="date" stroke="var(--text-tertiary)" fontSize={11} />
                  <YAxis stroke="var(--text-tertiary)" fontSize={11} />
                  <Tooltip contentStyle={customTooltipStyle} />
                  <Bar dataKey="minutes" fill="#6dd5fa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Task Categories Breakdown */}
            <motion.div variants={item} className="chart-container">
              <div className="chart-header">
                <span className="chart-title">Tasks by Category</span>
              </div>
              {categoryData.length === 0 ? (
                <div style={{ padding: 'var(--space-2xl)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                  No task data yet
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xl)' }}>
                  <ResponsiveContainer width="50%" height={200}>
                    <PieChart>
                      <Pie data={categoryData} innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                        {categoryData.map((entry, i) => (
                          <Cell key={i} fill={entry.color || CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={customTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                    {categoryData.map((cat, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', fontSize: 'var(--text-xs)' }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: cat.color || CHART_COLORS[i] }} />
                        <span>{cat.name}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>({cat.value})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Timer Categories */}
            <motion.div variants={item} className="chart-container">
              <div className="chart-header">
                <span className="chart-title">Time by Category (min)</span>
              </div>
              {timerCategoryData.length === 0 ? (
                <div style={{ padding: 'var(--space-2xl)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                  No timer data yet
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xl)' }}>
                  <ResponsiveContainer width="50%" height={200}>
                    <PieChart>
                      <Pie data={timerCategoryData} innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                        {timerCategoryData.map((entry, i) => (
                          <Cell key={i} fill={entry.color || CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={customTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                    {timerCategoryData.map((cat, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', fontSize: 'var(--text-xs)' }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: cat.color || CHART_COLORS[i] }} />
                        <span>{cat.name}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>({cat.value}m)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
