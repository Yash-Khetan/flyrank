const { Pool } = require('pg');

// In-Memory Repository
class InMemoryTaskRepository {
  constructor() {
    this.tasks = [];
    this.nextId = 1;
  }
  async getAll() { return this.tasks; }
  async getById(id) { return this.tasks.find(t => t.id === id); }
  async create(title) {
    const task = { id: this.nextId++, title, done: false };
    this.tasks.push(task);
    return task;
  }
  async update(id, updates) {
    const task = await this.getById(id);
    if (task) {
      if (updates.title !== undefined) task.title = updates.title;
      if (updates.done !== undefined) task.done = updates.done;
    }
    return task;
  }
  async delete(id) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      this.tasks.splice(index, 1);
      return true;
    }
    return false;
  }
}

// Postgres Repository
class PostgresTaskRepository {
  constructor(connectionString) {
    this.pool = new Pool({ connectionString });
  }
  async getAll() {
    const result = await this.pool.query('SELECT * FROM tasks ORDER BY id ASC');
    return result.rows;
  }
  async getById(id) {
    const result = await this.pool.query('SELECT * FROM tasks WHERE id = $1', [id]);
    return result.rows[0];
  }
  async create(title) {
    const result = await this.pool.query(
      'INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING *',
      [title, false]
    );
    return result.rows[0];
  }
  async update(id, updates) {
    let task = await this.getById(id);
    if (!task) return undefined;
    
    const newTitle = updates.title !== undefined ? updates.title : task.title;
    const newDone = updates.done !== undefined ? updates.done : task.done;
    
    const result = await this.pool.query(
      'UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *',
      [newTitle, newDone, id]
    );
    return result.rows[0];
  }
  async delete(id) {
    const result = await this.pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    return result.rowCount > 0;
  }
}

module.exports = { InMemoryTaskRepository, PostgresTaskRepository };
