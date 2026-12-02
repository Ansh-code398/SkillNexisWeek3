import { useState, useEffect, useCallback } from 'react';
import { Check, Calendar, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../api';

export default function TasksPage({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | completed
  const [priorityFilter, setPriorityFilter] = useState('all');

  // Create form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState('medium');

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter === 'active') params.set('completed', 'false');
      if (statusFilter === 'completed') params.set('completed', 'true');
      if (priorityFilter !== 'all') params.set('priority', priorityFilter);

      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await apiRequest(`/tasks${query}`);
      setTasks(res.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    try {
      const res = await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          priority,
          dueDate: dueDate || null
        })
      });
      setTasks((prev) => [res.data, ...prev]);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleComplete = async (task) => {
    try {
      const res = await apiRequest(`/tasks/${task._id}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: !task.completed })
      });
      setTasks((prev) => prev.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditPriority(task.priority || 'medium');
  };

  const saveEdit = async (id) => {
    if (!editTitle.trim()) return;
    try {
      const res = await apiRequest(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
          priority: editPriority
        })
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const remainingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-mark" style={{ marginBottom: 0 }}>
            
          </div>
          <div className="user-pill">
            <span>{user?.name}</span>
            <button type="button" className="btn btn-ghost" onClick={onLogout}>
              <LogOut size={15} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Your Tasks</h1>
            <p className="page-meta">
              {remainingCount} {remainingCount === 1 ? 'task' : 'tasks'} remaining
            </p>
          </div>
        </div>

        {error && <div className="error-banner">{error}</div>}

        <form className="composer-card" onSubmit={handleCreate}>
          <div className="composer-grid">
            <input
              type="text"
              className="input"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <select
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Priority"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              <span>Add Task</span>
            </button>
          </div>
          <div className="composer-extra">
            <input
              type="text"
              className="input"
              placeholder="Optional description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <input
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Due date"
            />
          </div>
        </form>

        <div className="toolbar">
          <div className="segmented">
            {['all', 'active', 'completed'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`seg-btn ${statusFilter === tab ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: '150px' }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">No tasks match the current view.</div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task._id} className="task-item">
                <button
                  type="button"
                  className={`task-check ${task.completed ? 'checked' : ''}`}
                  onClick={() => toggleComplete(task)}
                  aria-label="Toggle complete"
                >
                  {task.completed && <Check size={13} strokeWidth={3} />}
                </button>

                {editingId === task._id ? (
                  <div className="task-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input
                      type="text"
                      className="input"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        type="text"
                        className="input"
                        placeholder="Description"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />
                      <select
                        className="select"
                        style={{ width: '140px' }}
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="button" className="btn btn-primary" onClick={() => saveEdit(task._id)}>
                        Save
                      </button>
                      <button type="button" className="btn btn-ghost" onClick={() => setEditingId(null)}>
                        <X size={15} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="task-body">
                      <div className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</div>
                      {task.description && <div className="task-desc">{task.description}</div>}
                      <div className="task-badges">
                        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                        {task.dueDate && (
                          <span className="date-chip">
                            <Calendar size={12} />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="task-actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '0.4rem' }}
                        onClick={() => startEdit(task)}
                        aria-label="Edit task"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        onClick={() => handleDelete(task._id)}
                        aria-label="Delete task"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
