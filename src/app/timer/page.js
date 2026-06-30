'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/Toast';
import { CATEGORIES, formatTimerDisplay, formatDuration, getCategoryById } from '@/lib/utils';
import { format } from 'date-fns';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

export default function TimerPage() {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [activity, setActivity] = useState('');
  const [category, setCategory] = useState('general');
  const [startTime, setStartTime] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef(null);
  const { addToast } = useToast();

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/timer');
      const data = await res.json();
      setSessions(data);
    } catch (e) { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsed(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  function handleStart() {
    if (!activity.trim()) {
      addToast({ type: 'warning', title: 'Activity Required', message: 'Enter what you\'re working on' });
      return;
    }
    setIsRunning(true);
    setStartTime(new Date());
    setElapsed(0);
    addToast({ type: 'info', title: 'Timer Started', message: activity });
  }

  async function handleStop() {
    setIsRunning(false);
    const endTime = new Date();

    if (elapsed < 5) {
      addToast({ type: 'warning', title: 'Too Short', message: 'Session must be at least 5 seconds' });
      return;
    }

    try {
      await fetch('/api/timer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity,
          category,
          duration: elapsed,
          startedAt: startTime.toISOString(),
          endedAt: endTime.toISOString(),
        }),
      });
      addToast({ 
        type: 'success', 
        title: 'Session Saved', 
        message: `${activity} — ${formatDuration(elapsed)} (+${Math.floor(elapsed / 60)} XP)` 
      });
      fetchSessions();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to save session' });
    }

    setElapsed(0);
    setStartTime(null);
  }

  function handleReset() {
    setIsRunning(false);
    setElapsed(0);
    setStartTime(null);
  }

  async function deleteSession(id) {
    try {
      await fetch(`/api/timer?id=${id}`, { method: 'DELETE' });
      addToast({ type: 'success', title: 'Session Deleted' });
      fetchSessions();
    } catch (e) { /* ignore */ }
  }

  const today = format(new Date(), 'yyyy-MM-dd');
  const todaySessions = sessions.filter(s => s.startedAt?.startsWith(today));
  const todayTotal = todaySessions.reduce((sum, s) => sum + s.duration, 0);
  const allTotal = sessions.reduce((sum, s) => sum + s.duration, 0);

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header">
          <h1 className="page-title">Time Tracker</h1>
          <p className="page-subtitle">Track time spent on your activities</p>
        </motion.div>

        {/* Stats */}
        <motion.div variants={item} className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
          <div className="stat-card">
            <div className="stat-card-icon blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>
            </div>
            <div className="stat-card-value">{formatDuration(todayTotal)}</div>
            <div className="stat-card-label">Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon purple">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div className="stat-card-value">{formatDuration(allTotal)}</div>
            <div className="stat-card-label">All Time</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon green">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <div className="stat-card-value">{todaySessions.length}</div>
            <div className="stat-card-label">Sessions Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon yellow">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            </div>
            <div className="stat-card-value">{sessions.length}</div>
            <div className="stat-card-label">Total Sessions</div>
          </div>
        </motion.div>

        {/* Timer Display */}
        <motion.div variants={item} className="card" style={{ marginBottom: 'var(--space-xl)' }}>
          <div className="timer-display">
            <div className={`timer-time ${isRunning ? 'timer-pulse' : ''}`}>
              {formatTimerDisplay(elapsed)}
            </div>
            {isRunning && activity && (
              <div className="timer-activity">
                <span className="task-category-badge" style={{ borderLeftColor: getCategoryById(category).color, borderLeftWidth: '3px', marginRight: 'var(--space-sm)' }}>
                  {getCategoryById(category).label}
                </span>
                {activity}
              </div>
            )}

            {!isRunning && (
              <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)', width: '100%', maxWidth: '500px' }}>
                <input
                  className="form-input"
                  placeholder="What are you working on?"
                  value={activity}
                  onChange={e => setActivity(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleStart()}
                  style={{ flex: 1 }}
                />
                <select className="form-input form-select" value={category} onChange={e => setCategory(e.target.value)} style={{ width: '140px' }}>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
            )}

            <div className="timer-controls">
              {!isRunning ? (
                <button className="timer-btn start" onClick={handleStart} title="Start">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                </button>
              ) : (
                <>
                  <button className="timer-btn stop" onClick={handleStop} title="Stop & Save">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h12V5H6v14z"/></svg>
                  </button>
                  <button className="timer-btn" onClick={handleReset} title="Reset" style={{ background: 'var(--glass-bg)', border: '1px solid var(--border-primary)' }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 11-.57-8.38l5.67-5.67"/></svg>
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* Session History */}
        <motion.div variants={item} className="card">
          <div className="card-header">
            <span className="card-title">Session History</span>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{sessions.length} sessions</span>
          </div>
          {sessions.length === 0 ? (
            <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
              No sessions recorded yet. Start tracking your time!
            </div>
          ) : (
            <div className="task-list">
              {sessions.slice(0, 20).map(session => {
                const cat = getCategoryById(session.category);
                return (
                  <div key={session.id} className="task-item" style={{ cursor: 'default' }}>
                    <div className="task-content">
                      <div className="task-title">{session.activity}</div>
                      <div className="task-meta">
                        <span className="task-category-badge" style={{ borderLeftColor: cat.color, borderLeftWidth: '3px' }}>{cat.label}</span>
                        <span>{formatDuration(session.duration)}</span>
                        {session.startedAt && <span>{format(new Date(session.startedAt), 'MMM d, h:mm a')}</span>}
                      </div>
                    </div>
                    <div className="task-actions">
                      <button className="btn btn-icon btn-ghost sm" onClick={() => deleteSession(session.id)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
