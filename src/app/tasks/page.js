'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { CATEGORIES, PRIORITIES, getCategoryById, getPriorityById, generateId } from '@/lib/utils';

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const [form, setForm] = useState({
    title: '', description: '', priority: 'medium', category: 'general',
    dueDate: '', dueTime: '', subtasks: [],
  });

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (e) { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  function resetForm() {
    setForm({ title: '', description: '', priority: 'medium', category: 'general', dueDate: '', dueTime: '', subtasks: [] });
    setEditTask(null);
  }

  function openCreate() {
    resetForm();
    setShowModal(true);
  }

  function openEdit(task) {
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      category: task.category,
      dueDate: task.dueDate || '',
      dueTime: task.dueTime || '',
      subtasks: task.subtasks ? (typeof task.subtasks === 'string' ? JSON.parse(task.subtasks) : task.subtasks) : [],
    });
    setEditTask(task);
    setShowModal(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;

    try {
      if (editTask) {
        const res = await fetch('/api/tasks', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editTask.id, ...form }),
        });
        if (res.ok) {
          addToast({ type: 'success', title: 'Task Updated', message: form.title });
        }
      } else {
        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        if (res.ok) {
          addToast({ type: 'success', title: 'Task Created', message: form.title });
        }
      }
      setShowModal(false);
      resetForm();
      fetchTasks();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to save task' });
    }
  }

  async function toggleComplete(task) {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: task.id, status: newStatus }),
      });
      if (newStatus === 'completed') {
        addToast({ type: 'success', title: 'Task Completed!', message: `+15 XP for "${task.title}"` });
      }
      fetchTasks();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to update task' });
    }
  }

  async function deleteTask(id) {
    try {
      await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
      addToast({ type: 'success', title: 'Task Deleted' });
      fetchTasks();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to delete task' });
    }
  }

  async function clearCompleted() {
    try {
      await fetch('/api/tasks?id=completed', { method: 'DELETE' });
      addToast({ type: 'success', title: 'Cleared', message: 'All completed tasks removed' });
      fetchTasks();
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to clear tasks' });
    }
  }

  function addSubtask() {
    setForm(f => ({ ...f, subtasks: [...f.subtasks, { id: generateId(), title: '', completed: false }] }));
  }

  function updateSubtask(index, field, value) {
    setForm(f => {
      const subs = [...f.subtasks];
      subs[index] = { ...subs[index], [field]: value };
      return { ...f, subtasks: subs };
    });
  }

  function removeSubtask(index) {
    setForm(f => ({ ...f, subtasks: f.subtasks.filter((_, i) => i !== index) }));
  }

  let filtered = tasks;
  if (filter === 'pending') filtered = tasks.filter(t => t.status === 'pending');
  if (filter === 'completed') filtered = tasks.filter(t => t.status === 'completed');
  if (categoryFilter !== 'all') filtered = filtered.filter(t => t.category === categoryFilter);

  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const pendingCount = tasks.filter(t => t.status === 'pending').length;

  return (
    <div className="page-container">
      <motion.div variants={container} initial="hidden" animate="show">
        <motion.div variants={item} className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Daily Tasks</h1>
            <p className="page-subtitle">{pendingCount} pending · {completedCount} completed · {tasks.length} total</p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            {completedCount > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={clearCompleted}>Clear Done</button>
            )}
            <button className="btn btn-primary" onClick={openCreate}>+ Add Task</button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div variants={item} className="filter-bar">
          {['all', 'pending', 'completed'].map(f => (
            <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : f === 'pending' ? 'Pending' : 'Completed'}
            </button>
          ))}
          <div style={{ width: 1, height: 20, background: 'var(--border-primary)', margin: '0 var(--space-sm)' }} />
          <button className={`filter-chip ${categoryFilter === 'all' ? 'active' : ''}`} onClick={() => setCategoryFilter('all')}>
            All Categories
          </button>
          {CATEGORIES.map(cat => (
            <button key={cat.id} className={`filter-chip ${categoryFilter === cat.id ? 'active' : ''}`} onClick={() => setCategoryFilter(cat.id)} style={categoryFilter === cat.id ? { borderColor: cat.color } : {}}>
              {cat.label}
            </button>
          ))}
        </motion.div>

        {/* Task List */}
        {loading ? (
          <div className="empty-state"><div className="empty-state-icon animate-float">...</div></div>
        ) : filtered.length === 0 ? (
          <motion.div variants={item} className="empty-state">
            <div className="empty-state-icon" style={{ fontSize: '2rem', opacity: 0.3 }}>—</div>
            <div className="empty-state-title">
              {tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
            </div>
            <div className="empty-state-desc">
              {tasks.length === 0 ? 'Create your first task to start tracking your productivity!' : 'Try adjusting your filters.'}
            </div>
            {tasks.length === 0 && (
              <button className="btn btn-primary" onClick={openCreate}>+ Create First Task</button>
            )}
          </motion.div>
        ) : (
          <motion.div className="task-list" variants={container}>
            <AnimatePresence>
              {filtered.map((task) => {
                const cat = getCategoryById(task.category);
                const pri = getPriorityById(task.priority);
                const subtasks = task.subtasks ? (typeof task.subtasks === 'string' ? JSON.parse(task.subtasks) : task.subtasks) : [];
                const subtasksDone = subtasks.filter(s => s.completed).length;
                return (
                  <motion.div
                    key={task.id}
                    className={`task-item ${task.status === 'completed' ? 'completed' : ''}`}
                    variants={item}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: task.status === 'completed' ? 0.5 : 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                  >
                    <button
                      className={`task-checkbox ${task.status === 'completed' ? 'checked' : ''}`}
                      onClick={() => toggleComplete(task)}
                    >
                      {task.status === 'completed' && '✓'}
                    </button>
                    <div className="task-content" onClick={() => openEdit(task)}>
                      <div className="task-title">{task.title}</div>
                      <div className="task-meta">
                        <span className="task-category-badge" style={{ borderLeftColor: cat.color, borderLeftWidth: '3px' }}>{cat.label}</span>
                        <span className="task-priority-dot" style={{ backgroundColor: pri.color }} />
                        <span>{pri.label}</span>
                        {subtasks.length > 0 && (
                          <span>{subtasksDone}/{subtasks.length} subtasks</span>
                        )}
                        {task.dueDate && <span>{task.dueDate}</span>}
                        {task.dueTime && <span>{task.dueTime}</span>}
                      </div>
                    </div>
                    <div className="task-actions">
                      <button className="btn btn-icon btn-ghost sm" onClick={() => openEdit(task)} title="Edit">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="btn btn-icon btn-ghost sm" onClick={() => deleteTask(task.id)} title="Delete">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </motion.div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <Modal
            isOpen={showModal}
            onClose={() => { setShowModal(false); resetForm(); }}
            title={editTask ? 'Edit Task' : 'Create New Task'}
            footer={
              <>
                <button className="btn btn-secondary" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSubmit}>
                  {editTask ? 'Save Changes' : 'Create Task'}
                </button>
              </>
            }
          >
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="What needs to be done?" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input form-textarea" placeholder="Add details..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-input form-select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                    {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-input form-select" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Due Date</label>
                  <input type="date" className="form-input" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Due Time</label>
                  <input type="time" className="form-input" value={form.dueTime} onChange={e => setForm(f => ({ ...f, dueTime: e.target.value }))} />
                </div>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-sm)' }}>
                  <label className="form-label" style={{ margin: 0 }}>Subtasks</label>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={addSubtask}>+ Add</button>
                </div>
                {form.subtasks.map((sub, i) => (
                  <div key={sub.id || i} style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xs)', alignItems: 'center' }}>
                    <input type="checkbox" checked={sub.completed} onChange={e => updateSubtask(i, 'completed', e.target.checked)} style={{ accentColor: 'var(--accent-primary)' }} />
                    <input className="form-input" placeholder={`Subtask ${i + 1}`} value={sub.title} onChange={e => updateSubtask(i, 'title', e.target.value)} style={{ flex: 1 }} />
                    <button type="button" className="btn btn-icon btn-ghost sm" onClick={() => removeSubtask(i)}>✕</button>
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
