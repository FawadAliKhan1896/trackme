'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/Toast';
import { calculateLevel } from '@/lib/utils';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

export default function SettingsPage() {
  const [theme, setTheme] = useState('dark');
  const [stats, setStats] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem('trackme-theme') || 'dark';
    setTheme(saved);
    
    fetch('/api/stats').then(r => r.json()).then(setStats).catch(() => {});
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('trackme-theme', next);
    document.documentElement.setAttribute('data-theme', next);
  }

  async function exportData() {
    try {
      const [tasks, goals, milestones, sessions, achievements, stats, logs] = await Promise.all([
        fetch('/api/tasks').then(r => r.json()),
        fetch('/api/goals').then(r => r.json()),
        fetch('/api/milestones').then(r => r.json()),
        fetch('/api/timer').then(r => r.json()),
        fetch('/api/achievements').then(r => r.json()),
        fetch('/api/stats').then(r => r.json()),
        fetch('/api/daily-logs').then(r => r.json()),
      ]);

      const data = {
        exportedAt: new Date().toISOString(),
        version: '1.0',
        tasks, goals, milestones, sessions, achievements, stats, logs,
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trackme-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      addToast({ type: 'success', title: 'Data Exported', message: 'Your data has been downloaded as JSON' });
    } catch (e) {
      addToast({ type: 'error', title: 'Export Failed', message: 'Could not export data' });
    }
  }

  async function resetAllData() {
    if (!confirm('Are you sure you want to reset ALL data? This action cannot be undone!')) return;
    if (!confirm('This is your last chance. All tasks, goals, milestones, timer sessions, achievements, and stats will be deleted permanently.')) return;

    try {
      const tasks = await fetch('/api/tasks').then(r => r.json());
      for (const task of tasks) {
        await fetch(`/api/tasks?id=${task.id}`, { method: 'DELETE' });
      }

      const goals = await fetch('/api/goals').then(r => r.json());
      for (const goal of goals) {
        await fetch(`/api/goals?id=${goal.id}`, { method: 'DELETE' });
      }

      const milestones = await fetch('/api/milestones').then(r => r.json());
      for (const ms of milestones) {
        await fetch(`/api/milestones?id=${ms.id}`, { method: 'DELETE' });
      }

      const sessions = await fetch('/api/timer').then(r => r.json());
      for (const session of sessions) {
        await fetch(`/api/timer?id=${session.id}`, { method: 'DELETE' });
      }

      await fetch('/api/stats', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalXP: 0, level: 1, currentStreak: 0, longestStreak: 0,
          totalTasksDone: 0, totalTimeTracked: 0, lastActiveDate: null,
        }),
      });

      addToast({ type: 'success', title: 'Data Reset', message: 'All data has been cleared' });
      window.location.reload();
    } catch (e) {
      addToast({ type: 'error', title: 'Reset Failed', message: 'Could not reset data' });
    }
  }

  const levelInfo = stats ? calculateLevel(stats.totalXP || 0) : { level: 1, currentXP: 0, nextLevelXP: 100, totalXP: 0 };

  return (
    <div className="page-container" style={{ maxWidth: '700px' }}>
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header">
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Customize your TrackMe experience</p>
        </motion.div>

        {/* Appearance */}
        <motion.div variants={item} className="card" style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="settings-section">
            <div className="settings-section-title">Appearance</div>
            <div className="settings-row">
              <div>
                <div className="settings-row-label">Theme</div>
                <div className="settings-row-desc">Choose between dark and light mode</div>
              </div>
              <label className="toggle">
                <input type="checkbox" checked={theme === 'light'} onChange={toggleTheme} />
                <span className="toggle-slider" />
              </label>
            </div>
            <div className="settings-row" style={{ justifyContent: 'flex-start', gap: 'var(--space-md)' }}>
              <button className="btn btn-secondary btn-sm" style={theme === 'dark' ? { borderColor: 'var(--accent-primary)', background: 'var(--accent-primary-glow)' } : {}} onClick={() => { setTheme('dark'); localStorage.setItem('trackme-theme', 'dark'); document.documentElement.setAttribute('data-theme', 'dark'); }}>
                Dark
              </button>
              <button className="btn btn-secondary btn-sm" style={theme === 'light' ? { borderColor: 'var(--accent-primary)', background: 'var(--accent-primary-glow)' } : {}} onClick={() => { setTheme('light'); localStorage.setItem('trackme-theme', 'light'); document.documentElement.setAttribute('data-theme', 'light'); }}>
                Light
              </button>
            </div>
          </div>
        </motion.div>

        {/* Profile Stats */}
        <motion.div variants={item} className="card" style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="settings-section">
            <div className="settings-section-title">Your Stats</div>
            {stats && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div className="settings-row-label">Level</div>
                  <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--accent-primary)' }}>{levelInfo.level}</div>
                </div>
                <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div className="settings-row-label">Total XP</div>
                  <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800 }}>{levelInfo.totalXP}</div>
                </div>
                <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div className="settings-row-label">Tasks Done</div>
                  <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800 }}>{stats.totalTasksDone}</div>
                </div>
                <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <div className="settings-row-label">Longest Streak</div>
                  <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800 }}>{stats.longestStreak} days</div>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Data Management */}
        <motion.div variants={item} className="card" style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="settings-section">
            <div className="settings-section-title">Data Management</div>
            <div className="settings-row">
              <div>
                <div className="settings-row-label">Export Data</div>
                <div className="settings-row-desc">Download all your data as a JSON file</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={exportData}>Export</button>
            </div>
            <div className="settings-row">
              <div>
                <div className="settings-row-label">Reset All Data</div>
                <div className="settings-row-desc">Permanently delete everything. Cannot be undone!</div>
              </div>
              <button className="btn btn-danger btn-sm" onClick={resetAllData}>Reset</button>
            </div>
          </div>
        </motion.div>

        {/* About */}
        <motion.div variants={item} className="card">
          <div className="settings-section">
            <div className="settings-section-title">About</div>
            <div className="settings-row">
              <div>
                <div className="settings-row-label">TrackMe</div>
                <div className="settings-row-desc">Personal Productivity & Progress Tracker v1.0</div>
              </div>
            </div>
            <div className="settings-row">
              <div>
                <div className="settings-row-label">Stack</div>
                <div className="settings-row-desc">Next.js 14 • Prisma • SQLite • Recharts • Framer Motion</div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
