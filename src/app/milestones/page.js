'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { PRIORITIES, getPriorityById, getDaysUntil } from '@/lib/utils';
import { format } from 'date-fns';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

export default function MilestonesPage() {
  const [milestones, setMilestones] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editMs, setEditMs] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const [form, setForm] = useState({
    title: '', description: '', deadline: '', priority: 'medium',
  });

  const fetchMilestones = useCallback(async () => {
    try {
      const res = await fetch('/api/milestones');
      const data = await res.json();
      setMilestones(data);
    } catch (e) { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchMilestones(); }, [fetchMilestones]);

  function resetForm() {
    setForm({ title: '', description: '', deadline: '', priority: 'medium' });
    setEditMs(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      if (editMs) {
        await fetch('/api/milestones', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editMs.id, ...form }),
        });
        addToast({ type: 'success', title: 'Milestone Updated' });
      } else {
        await fetch('/api/milestones', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        addToast({ type: 'success', title: 'Milestone Created' });
      }
      setShowModal(false);
      resetForm();
      fetchMilestones();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to save milestone' });
    }
  }

  async function toggleComplete(ms) {
    const newStatus = ms.status === 'completed' ? 'pending' : 'completed';
    try {
      await fetch('/api/milestones', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ms.id, status: newStatus }),
      });
      if (newStatus === 'completed') {
        addToast({ type: 'achievement', title: 'Milestone Reached!', message: `"${ms.title}" — +30 XP!` });
      }
      fetchMilestones();
    } catch (e) { /* ignore */ }
  }

  async function deleteMilestone(id) {
    try {
      await fetch(`/api/milestones?id=${id}`, { method: 'DELETE' });
      addToast({ type: 'success', title: 'Milestone Deleted' });
      fetchMilestones();
    } catch (e) { /* ignore */ }
  }

  let filtered = milestones;
  if (filter === 'pending') filtered = milestones.filter(m => m.status === 'pending');
  if (filter === 'completed') filtered = milestones.filter(m => m.status === 'completed');

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Milestones</h1>
            <p className="page-subtitle">{milestones.filter(m => m.status === 'completed').length}/{milestones.length} achieved</p>
          </div>
          <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>+ New Milestone</button>
        </motion.div>

        <motion.div variants={item} className="filter-bar">
          {['all', 'pending', 'completed'].map(f => (
            <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'pending' ? 'Pending' : 'Completed'}
            </button>
          ))}
        </motion.div>

        {loading ? (
          <div className="empty-state"><div className="empty-state-icon animate-float">...</div></div>
        ) : filtered.length === 0 ? (
          <motion.div variants={item} className="empty-state">
            <div className="empty-state-icon" style={{ fontSize: '2rem', opacity: 0.3 }}>—</div>
            <div className="empty-state-title">{milestones.length === 0 ? 'No milestones yet' : 'No matching milestones'}</div>
            <div className="empty-state-desc">Create milestones to mark significant achievements on your journey!</div>
            {milestones.length === 0 && (
              <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>+ Create First Milestone</button>
            )}
          </motion.div>
        ) : (
          <motion.div className="timeline" variants={container}>
            {filtered.map(ms => {
              const pri = getPriorityById(ms.priority);
              const daysLeft = ms.deadline ? getDaysUntil(ms.deadline) : null;
              const isOverdue = daysLeft !== null && daysLeft < 0 && ms.status !== 'completed';
              return (
                <motion.div key={ms.id} className="timeline-item" variants={item}>
                  <div className={`timeline-dot ${ms.status === 'completed' ? 'completed' : 'active'}`} />
                  <div className="timeline-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-xs)' }}>
                          <span className="task-priority-dot" style={{ backgroundColor: pri.color }} />
                          <span style={{ fontSize: 'var(--text-xs)', color: pri.color, fontWeight: 600 }}>{pri.label}</span>
                          {ms.status === 'completed' && (
                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--success)', fontWeight: 600 }}>Completed</span>
                          )}
                          {isOverdue && (
                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--danger)', fontWeight: 600 }}>Overdue</span>
                          )}
                        </div>
                        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-xs)', textDecoration: ms.status === 'completed' ? 'line-through' : 'none', opacity: ms.status === 'completed' ? 0.6 : 1 }}>
                          {ms.title}
                        </h3>
                        {ms.description && (
                          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                            {ms.description}
                          </p>
                        )}
                        <div style={{ display: 'flex', gap: 'var(--space-md)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                          {ms.deadline && (
                            <span>{format(new Date(ms.deadline), 'MMM d, yyyy')} {daysLeft !== null && daysLeft >= 0 ? `(${daysLeft}d left)` : ''}</span>
                          )}
                          <span>Created {format(new Date(ms.createdAt), 'MMM d')}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                        <button className="btn btn-icon btn-ghost sm" onClick={() => toggleComplete(ms)} title={ms.status === 'completed' ? 'Mark Pending' : 'Mark Completed'}>
                          {ms.status === 'completed' ? (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 4v6h6M3 10a9 9 0 11-1.34-4"/></svg>
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                          )}
                        </button>
                        <button className="btn btn-icon btn-ghost sm" onClick={() => {
                          setForm({ title: ms.title, description: ms.description || '', deadline: ms.deadline || '', priority: ms.priority });
                          setEditMs(ms);
                          setShowModal(true);
                        }} title="Edit">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button className="btn btn-icon btn-ghost sm" onClick={() => deleteMilestone(ms.id)} title="Delete">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                        </button>
                      </div>
                    </div>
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
            title={editMs ? 'Edit Milestone' : 'New Milestone'}
            footer={
              <>
                <button className="btn btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSubmit}>{editMs ? 'Save' : 'Create'}</button>
              </>
            }
          >
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="e.g., Launch MVP" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" placeholder="Details..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Deadline</label>
                  <input type="date" className="form-input" value={form.deadline} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                    {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </div>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
