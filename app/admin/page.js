'use client';

import { useEffect, useState } from 'react';

const TYPE_BADGE = {
  textbook: '📖 Textbook',
  notes: '📝 Notes',
  assignment: '📋 Assignment',
  other: '📎 Other',
};

export default function Admin() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const saved = localStorage.getItem('theme') || 'light';
    setTheme(saved);
    document.documentElement.setAttribute('data-theme', saved);

    const auth = sessionStorage.getItem('admin_auth');
    if (auth === 'true') {
      setAuthenticated(true);
      fetchData();
    }
  }, []);

  useEffect(() => {
    if (authenticated) fetchData();
  }, [authenticated]);

  function fetchData() {
    fetch('/api/subjects').then((r) => r.json()).then(setSubjects);
    fetch('/api/resources').then((r) => r.json()).then(setResources);
  }

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      sessionStorage.setItem('admin_auth', 'true');
      setAuthenticated(true);
      fetchData();
    } else {
      setError('Wrong password');
    }
  };

  const logout = () => {
    sessionStorage.removeItem('admin_auth');
    setAuthenticated(false);
  };

  const deleteResource = async (id) => {
    if (!confirm('Delete this resource?')) return;
    await fetch(`/api/resources/${id}`, { method: 'DELETE' });
    fetchData();
  };

  if (!authenticated) {
    return (
      <div className="login-page">
        <form onSubmit={handleLogin} className="login-form">
          <h2>🔐 Admin Access</h2>
          <p>Enter the admin password to manage content.</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoFocus
          />
          {error && <p className="error">{error}</p>}
          <button type="submit" className="btn">Login</button>
        </form>
      </div>
    );
  }

  return (
    <>
      <header>
        <div className="header-inner">
          <a href="/" className="logo">
            <span className="logo-icon">🎓</span>
            <div>
              <div className="logo-text">Admin Panel</div>
              <div className="logo-sub">BCA Tuition</div>
            </div>
          </a>
          <nav>
            <a href="/" style={{ fontSize: '0.85rem' }}>← View Site</a>
            <a onClick={logout} style={{ fontSize: '0.85rem' }}>Logout</a>
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <div className="admin-grid">
          <section>
            <div className="section-header">
              <h2>➕ Add Subject</h2>
            </div>
            <form action="/api/subjects" method="POST" className="admin-form">
              <div className="form-group">
                <label>Subject Name</label>
                <input name="name" placeholder="e.g. Programming in C" required />
              </div>
              <div className="form-group">
                <label>Subject Code</label>
                <input name="code" placeholder="e.g. BCA-101" required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" placeholder="Brief description..." />
              </div>
              <div className="form-group">
                <label>Icon</label>
                <input name="icon" placeholder="📚 (emoji)" defaultValue="📚" />
              </div>
              <button type="submit" className="btn">Save Subject</button>
            </form>

            <div className="section-header" style={{ marginTop: '2rem' }}>
              <h2>📚 Subjects ({subjects.length})</h2>
            </div>
            <div className="admin-list">
              {subjects.map((s) => (
                <div key={s.id} className="admin-list-item">
                  <span>{s.icon} <strong>{s.name}</strong> <span className="code">({s.code})</span></span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="section-header">
              <h2>➕ Add Resource</h2>
            </div>
            <form action="/api/resources" method="POST" className="admin-form">
              <div className="form-group">
                <label>Subject</label>
                <select name="subject_id" required>
                  <option value="">Select a subject...</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Title</label>
                <input name="title" placeholder="e.g. Unit 1 - Introduction" required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select name="type" required>
                  <option value="textbook">📖 Textbook</option>
                  <option value="notes">📝 Notes</option>
                  <option value="assignment">📋 Assignment</option>
                  <option value="other">📎 Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Google Drive Link</label>
                <input name="drive_link" placeholder="https://drive.google.com/file/d/..." />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea name="description" placeholder="Optional description..." />
              </div>
              <button type="submit" className="btn">Add Resource</button>
            </form>

            <div className="section-header" style={{ marginTop: '2rem' }}>
              <h2>📄 Resources ({resources.length})</h2>
            </div>
            <div className="admin-list">
              {resources.map((r) => (
                <div key={r.id} className="admin-list-item">
                  <div className="admin-list-info">
                    <span className="resource-type">{TYPE_BADGE[r.type] || '📎 Other'}</span>
                    <strong>{r.title}</strong>
                    <span className="code"> — {r.subject_name}</span>
                    {r.file_path && <span className="has-link">🔗</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {r.file_path && <a href={r.file_path} target="_blank" rel="noopener noreferrer" className="btn btn-sm">Open</a>}
                    <button className="btn btn-sm btn-danger" onClick={() => deleteResource(r.id)}>🗑️</button>
                  </div>
                </div>
              ))}
              {resources.length === 0 && <p className="empty-note">No resources yet.</p>}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
