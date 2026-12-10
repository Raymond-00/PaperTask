import { useState } from 'react';

export default function TodoList({ tasks, setTasks }) {
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const addTask = () => {
    const v = input.trim();
    if (!v) return;
    setTasks([...tasks, { id: Date.now(), text: v, done: false }]);
    setInput('');
  };

  const visible = tasks.filter((t) => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });
  const remaining = tasks.filter((t) => !t.done).length;

  const saveEdit = () => {
    const v = editText.trim();
    if (!v) {
      setEditingId(null);
      return;
    }
    setTasks(tasks.map((t) => (t.id === editingId ? { ...t, text: v } : t)));
    setEditingId(null);
  };

  return (
    <div className="card">
      <div className="card-head">
        <h2>To-Do List</h2>
        <span className="muted">{remaining} left</span>
      </div>

      <div className="row">
        <input
          type="text"
          placeholder="Add a task"
          aria-label="New task"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') addTask(); }}
        />
        <button className="btn-primary" onClick={addTask}>Add</button>
      </div>

      <div className="filters">
        {['all', 'active', 'done'].map((f) => (
          <button
            key={f}
            className={filter === f ? 'btn-ghost active' : 'btn-ghost'}
            onClick={() => setFilter(f)}
          >
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="empty">{tasks.length === 0 ? 'No tasks yet.' : 'Nothing in this view.'}</p>
      ) : (
        <ul className="todo">
          {visible.map((t) => (
            <li key={t.id} className={t.done ? 'todo-item done' : 'todo-item'}>
              <input
                type="checkbox"
                checked={t.done}
                aria-label={`Mark "${t.text}" as done`}
                onChange={() => setTasks(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
              />
              {editingId === t.id ? (
                <>
                  <input
                    className="edit-input"
                    value={editText}
                    aria-label="Edit task"
                    autoFocus
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                  <button className="icon-btn" onClick={saveEdit}>Save</button>
                </>
              ) : (
                <>
                  <span className="label-text">{t.text}</span>
                  <button
                    className="icon-btn"
                    onClick={() => { setEditingId(t.id); setEditText(t.text); }}
                  >
                    Edit
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={`Delete "${t.text}"`}
                    onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))}
                  >
                    ❌
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="footer">
        <span>{tasks.length} total</span>
        {tasks.some((t) => t.done) && (
          <button className="btn-ghost" onClick={() => setTasks(tasks.filter((t) => !t.done))}>
            Clear completed
          </button>
        )}
      </div>
    </div>
  );
}
