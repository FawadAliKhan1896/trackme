'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { CATEGORIES, getCategoryById, generateId } from '@/lib/utils';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

const STATUS_OPTIONS = [
  { id: 'not_started', label: 'Not Started', color: 'var(--text-secondary)' },
  { id: 'in_progress', label: 'In Progress', color: 'var(--accent-primary)' },
  { id: 'completed', label: 'Completed', color: 'var(--success)' },
  { id: 'archived', label: 'Archived', color: 'var(--text-tertiary)' },
];

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editGoal, setEditGoal] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const [form, setForm] = useState({
    title: '', description: '', category: 'personal', targetDate: '', progress: 0, status: 'not_started', keyResults: [],
  });

  const fetchGoals = useCallback(async () => {
    try {
      const res = await fetch('/api/goals');
      const data = await res.json();
      setGoals(data);
    } catch (e) { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  function resetForm() {
    setForm({ title: '', description: '', category: 'personal', targetDate: '', progress: 0, status: 'not_started', keyResults: [] });
    setEditGoal(null);
  }

  function openEdit(goal) {
    setForm({
      title: goal.title,
      description: goal.description || '',
      category: goal.category,
      targetDate: goal.targetDate || '',
      progress: goal.progress,
      status: goal.status,
      keyResults: goal.keyResults || [],
    });
    setEditGoal(goal);
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      if (editGoal) {
        await fetch('/api/goals', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editGoal.id, ...form }),
        });
        addToast({ type: 'success', title: 'Goal Updated' });
      } else {
        await fetch('/api/goals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        addToast({ type: 'success', title: 'Goal Created', message: `+5 XP for "${form.title}"` });
      }
      setShowModal(false);
      resetForm();
      fetchGoals();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to save goal' });
    }
  }

  async function updateProgress(goal, newProgress) {
    const newStatus = newProgress >= 100 ? 'completed' : newProgress > 0 ? 'in_progress' : 'not_started';
    try {
      await fetch('/api/goals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: goal.id, progress: Math.min(100, newProgress), status: newStatus }),
      });
      if (newProgress >= 100) {
        addToast({ type: 'achievement', title: 'Goal Completed!', message: `"${goal.title}" — +50 XP!` });
      }
      fetchGoals();
    } catch (e) { /* ignore */ }
  }

  async function deleteGoal(id) {
    try {
      await fetch(`/api/goals?id=${id}`, { method: 'DELETE' });
      addToast({ type: 'success', title: 'Goal Deleted' });
      fetchGoals();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to delete goal' });
    }
  }

  function addKeyResult() {
    setForm(f => ({ ...f, keyResults: [...f.keyResults, { id: generateId(), title: '', completed: false }] }));
  }

  let filtered = goals;
  if (statusFilter !== 'all') filtered = goals.filter(g => g.status === statusFilter);

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Goals</h1>
            <p className="page-subtitle">{goals.filter(g => g.status !== 'archived').length} active goals</p>
          </div>
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>+ New Goal</button>
        </motion.div>

        <motion.div variants={item} className="filter-bar">
          <button className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
          {STATUS_OPTIONS.map(s => (
            <button key={s.id} className={`filter-chip ${statusFilter === s.id ? 'active' : ''}`} onClick={() => setStatusFilter(s.id)}>
              {s.label}
            </button>
          ))}
        </motion.div>

        {loading ? (
          <div className="empty-state"><div className="empty-state-icon animate-float">...</div></div>
        ) : filtered.length === 0 ? (
          <motion.div variants={item} className="empty-state">
            <div className="empty-state-icon" style={{ fontSize: '2rem', opacity: 0.3 }}>—</div>
            <div className="empty-state-title">{goals.length === 0 ? 'No goals yet' : 'No matching goals'}</div>
            <div className="empty-state-desc">Set your first goal and start making progress towards it!</div>
            {goals.length === 0 && (
              <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>+ Create First Goal</button>
            )}
          </motion.div>
        ) : (
          <motion.div className="goals-grid" variants={container}>
            {filtered.map(goal => {
              const cat = getCategoryById(goal.category);
              const status = STATUS_OPTIONS.find(s => s.id === goal.status) || STATUS_OPTIONS[0];
              const keyResults = goal.keyResults || [];
              const krDone = keyResults.filter(kr => kr.completed).length;
              return (
                <motion.div key={goal.id} className="goal-card" variants={item} layout>
                  <div className="goal-card-header">
                    <div>
                      <span className="task-category-badge" style={{ marginBottom: 'var(--space-sm)', display: 'inline-flex', borderLeftColor: cat.color, borderLeftWidth: '3px' }}>
                        {cat.label}
                      </span>
                      <div className="goal-card-title">{goal.title}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                      <button className="btn btn-icon btn-ghost sm" onClick={() => openEdit(goal)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="btn btn-icon btn-ghost sm" onClick={() => deleteGoal(goal.id)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                      </button>
                    </div>
                  </div>
                  {goal.description && <p className="goal-card-desc">{goal.description}</p>}

                  <div className="progress-label">
                    <span className="progress-label-text" style={{ color: status.color }}>{status.label}</span>
                    <span className="progress-label-value">{goal.progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{
                      width: `${goal.progress}%`,
                      background: goal.progress >= 100 ? 'linear-gradient(135deg, var(--success), #6dd5fa)' : undefined,
                    }} />
                  </div>

                  <div style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 'var(--space-md)' }}>
                    {[10, 25].map(inc => (
                      <button key={inc} className="btn btn-secondary btn-sm" onClick={() => updateProgress(goal, goal.progress + inc)} disabled={goal.progress >= 100}>
                        +{inc}%
                      </button>
                    ))}
                    {goal.progress < 100 && (
                      <button className="btn btn-success btn-sm" onClick={() => updateProgress(goal, 100)}>Complete</button>
                    )}
                  </div>

                  {keyResults.length > 0 && (
                    <div style={{ marginTop: 'var(--space-md)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                      {krDone}/{keyResults.length} key results
                    </div>
                  )}

                  <div className="goal-card-footer">
                    {goal.targetDate && <span>{goal.targetDate}</span>}
                    <span style={{ color: cat.color }}>{cat.label}</span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {showModal && (
          <Modal
            isOpen={showModal}
            onClose={() => { setShowModal(false); resetForm(); }}
            title={editGoal ? 'Edit Goal' : 'Create New Goal'}
            footer={
              <>
                <button className="btn btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSubmit}>{editGoal ? 'Save' : 'Create'}</button>
              </>
            }
          >
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="e.g., Learn TypeScript" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" placeholder="Describe your goal..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Target Date</label>
                  <input type="date" className="form-input" value={form.targetDate} onChange={e => setForm(f => ({ ...f, targetDate: e.target.value }))} />
                </div>
              </div>
              {editGoal && (
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Progress ({form.progress}%)</label>
                    <input type="range" min="0" max="100" value={form.progress} onChange={e => setForm(f => ({ ...f, progress: parseInt(e.target.value) }))} style={{ width: '100%', accentColor: 'var(--accent-primary)' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-input form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      {STATUS_OPTIONS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>
                </div>
              )}

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-sm)' }}>
                  <label className="form-label" style={{ margin: 0 }}>Key Results</label>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={addKeyResult}>+ Add</button>
                </div>
                {form.keyResults.map((kr, i) => (
                  <div key={kr.id || i} style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xs)', alignItems: 'center' }}>
                    <input type="checkbox" checked={kr.completed} onChange={e => {
                      const krs = [...form.keyResults];
                      krs[i] = { ...krs[i], completed: e.target.checked };
                      setForm(f => ({ ...f, keyResults: krs }));
                    }} style={{ accentColor: 'var(--accent-primary)' }} />
                    <input className="form-input" placeholder={`Key result ${i + 1}`} value={kr.title} onChange={e => {
                      const krs = [...form.keyResults];
                      krs[i] = { ...krs[i], title: e.target.value };
                      setForm(f => ({ ...f, keyResults: krs }));
                    }} style={{ flex: 1 }} />
                    <button type="button" className="btn btn-icon btn-ghost sm" onClick={() => {
                      setForm(f => ({ ...f, keyResults: f.keyResults.filter((_, idx) => idx !== i) }));
                    }}>✕</button>
                  </div>
                ))}
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
