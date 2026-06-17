'use client';

import { useEffect, useState, useCallback } from 'react';

const TYPE_BADGE = {
  textbook: '📖 Textbook',
  notes: '📝 Notes',
  assignment: '📋 Assignment',
  other: '📎 Other',
};

export default function Home() {
  const [subjects, setSubjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const saved = localStorage.getItem('theme') || 'light';
    setTheme(saved);
    document.documentElement.setAttribute('data-theme', saved);

    fetch('/api/subjects')
      .then((r) => r.json())
      .then(setSubjects);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  };

  const loadResources = useCallback((subjectId, subjectName) => {
    setSelectedSubject(subjectName);
    fetch(`/api/resources?subject_id=${subjectId}`)
      .then((r) => r.json())
      .then(setResources);
  }, []);

  return (
    <>
      <header>
        <div className="header-inner">
          <a href="/" className="logo">
            <span className="logo-icon">🎓</span>
            <div>
              <div className="logo-text">BCA Tuition</div>
              <div className="logo-sub">Learn &amp; Excel</div>
            </div>
          </a>
          <nav>
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>Master BCA with Expert Guidance</h1>
          <p>Access textbooks, study notes, and assignments curated for BCA 1st Year students. Everything you need in one place.</p>
        </section>

        <section>
          <div className="section-header">
            <h2>📚 Subjects</h2>
          </div>
          <div className="subjects-grid">
            {subjects.map((s) => (
              <div key={s.id} className="subject-card" onClick={() => loadResources(s.id, s.name)}>
                <div className="icon">{s.icon || '📚'}</div>
                <h3>{s.name}</h3>
                <div className="code">{s.code}</div>
                <div className="desc">{s.description || ''}</div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="section-header">
            <h2>{selectedSubject ? `Resources - ${selectedSubject}` : 'Resources'}</h2>
          </div>
          <div className="resources-list">
            {selectedSubject && resources.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <p>No resources added yet for this subject.</p>
              </div>
            )}
            {!selectedSubject && (
              <div className="empty-state">
                <div className="empty-icon">📂</div>
                <p>Click on a subject to view its resources.</p>
              </div>
            )}
            {resources.map((r) => (
              <div key={r.id} className="resource-item">
                <div className="resource-info">
                  <h4>
                    <span className="resource-type">{TYPE_BADGE[r.type] || '📎 Other'}</span>
                    {r.title}
                  </h4>
                  <p>{r.description || ''}</p>
                </div>
                <div className="resource-actions">
                  {r.file_path && (
                    <a href={r.file_path} target="_blank" rel="noopener noreferrer" className="btn btn-sm">📥 Open</a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-content">
          <p className="footer-text">Interested for a class?</p>
          <a href="https://wa.me/919288657188" target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
            💬 Contact us
          </a>
        </div>
      </footer>
    </>
  );
}
