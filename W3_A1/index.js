const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openApiDoc = require('./openapi.json');

// Using Node's built-in SQLite (requires Node 22.5+)
// This is used because better-sqlite3 failed to build due to missing C++ build tools.
// The API is almost identical to better-sqlite3.
const { DatabaseSync } = require('node:sqlite');

const app = express();
const port = 3000;

app.use(express.json());

// Serve Swagger UI
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDoc));

// Stage 0: Create your database
const db = new DatabaseSync('tasks.db');

// Create table if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0
  )
`);

// Insert three example tasks only if the table is empty
const countStmt = db.prepare('SELECT COUNT(*) as count FROM tasks');
const count = countStmt.get().count;

if (count === 0) {
  const insert = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)');
  
  // node:sqlite doesn't have a transaction helper like better-sqlite3 yet,
  // so we just execute them directly or use a BEGIN/COMMIT block.
  db.exec('BEGIN TRANSACTION');
  try {
    const defaultTasks = [
      { title: 'Buy groceries', done: false },
      { title: 'Read a book', done: true },
      { title: 'Learn Express', done: false }
    ];
    for (const task of defaultTasks) {
      insert.run(task.title, task.done ? 1 : 0);
    }
    db.exec('COMMIT');
    console.log('Database initialized with 3 example tasks.');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Failed to initialize db', err);
  }
}

// Helper to convert SQLite row (done = 0/1) to API task (done = false/true)
const mapTask = (row) => ({
  id: row.id,
  title: row.title,
  done: row.done === 1
});

// Root and health
app.get('/', (req, res) => {
  res.json({ name: 'Task API (SQLite)', version: '2.0', endpoints: ['/tasks'] });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Stage 1: Read from the database
app.get('/tasks', (req, res) => {
  const rows = db.prepare('SELECT * FROM tasks').all();
  res.json(rows.map(mapTask));
});

app.get('/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  
  if (!row) {
    return res.status(404).json({ error: `Task ${taskId} not found` });
  }
  
  res.json(mapTask(row));
});

// Stage 2: Create new tasks
app.post('/tasks', (req, res) => {
  const { title } = req.body;
  
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required and cannot be empty' });
  }
  
  const info = db.prepare('INSERT INTO tasks (title, done) VALUES (?, ?)').run(title.trim(), 0);
  
  const newTask = {
    id: info.lastInsertRowid,
    title: title.trim(),
    done: false
  };
  
  res.status(201).json(newTask);
});

// Stage 3: Update and delete
app.put('/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const { title, done } = req.body;
  
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
  
  if (!existing) {
    return res.status(404).json({ error: `Task ${taskId} not found` });
  }
  
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Request body cannot be empty' });
  }
  
  let newTitle = existing.title;
  let newDone = existing.done;
  
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    newTitle = title.trim();
  }
  
  if (done !== undefined) {
    if (typeof done !== 'boolean') {
      return res.status(400).json({ error: 'done must be a boolean' });
    }
    newDone = done ? 1 : 0;
  }
  
  db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?').run(newTitle, newDone, taskId);
  
  res.json({
    id: taskId,
    title: newTitle,
    done: newDone === 1
  });
});

app.delete('/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  
  const info = db.prepare('DELETE FROM tasks WHERE id = ?').run(taskId);
  
  if (info.changes === 0) {
    return res.status(404).json({ error: `Task ${taskId} not found` });
  }
  
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
