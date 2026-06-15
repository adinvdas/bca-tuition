import { createClient } from '@libsql/client';

function getDb() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    throw new Error('TURSO_DATABASE_URL is not set. Configure it in .env.local');
  }
  return createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
}

export const db = {
  execute: (...args) => getDb().execute(...args),
};

const SUBJECTS_TABLE = `
  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '📚',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

const RESOURCES_TABLE = `
  CREATE TABLE IF NOT EXISTS resources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('textbook', 'notes', 'assignment', 'other')),
    file_path TEXT,
    description TEXT,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
  )
`;

export async function migrate() {
  await db.execute(SUBJECTS_TABLE);
  await db.execute(RESOURCES_TABLE);
}

export async function addSubject(name, code, description, icon = '📚') {
  const result = await db.execute({
    sql: 'INSERT INTO subjects (name, code, description, icon) VALUES (?, ?, ?, ?)',
    args: [name, code, description, icon],
  });
  return result;
}

export async function getSubjects() {
  const result = await db.execute('SELECT * FROM subjects ORDER BY name');
  return result.rows;
}

export async function getSubject(id) {
  const result = await db.execute({
    sql: 'SELECT * FROM subjects WHERE id = ?',
    args: [id],
  });
  return result.rows[0] || null;
}

export async function addResource(subjectId, title, type, filePath, description) {
  const result = await db.execute({
    sql: 'INSERT INTO resources (subject_id, title, type, file_path, description) VALUES (?, ?, ?, ?, ?)',
    args: [subjectId, title, type, filePath, description],
  });
  return result;
}

export async function getResources(subjectId = null) {
  if (subjectId) {
    const result = await db.execute({
      sql: `SELECT r.*, s.name AS subject_name FROM resources r
            JOIN subjects s ON r.subject_id = s.id
            WHERE r.subject_id = ?
            ORDER BY r.uploaded_at DESC`,
      args: [subjectId],
    });
    return result.rows;
  }
  const result = await db.execute(`
    SELECT r.*, s.name AS subject_name FROM resources r
    JOIN subjects s ON r.subject_id = s.id
    ORDER BY r.uploaded_at DESC
  `);
  return result.rows;
}

export async function deleteResource(id) {
  await db.execute({
    sql: 'DELETE FROM resources WHERE id = ?',
    args: [id],
  });
}

export async function deleteSubject(id) {
  await db.execute({
    sql: 'DELETE FROM subjects WHERE id = ?',
    args: [id],
  });
}
