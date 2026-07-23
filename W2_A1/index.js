const express = require('express');
const swaggerUi = require('swagger-ui-express');
const openApiDoc = require('./openapi.json');

const app = express();
const port = 3000;

app.use(express.json()); // Built-in middleware to parse JSON bodies

// Serve Swagger UI
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiDoc));

// In-memory list of tasks (Stage 2)
let tasks = [
  { id: 1, title: 'Buy groceries', done: false },
  { id: 2, title: 'Read a book', done: true },
  { id: 3, title: 'Learn Express', done: false },
];
let nextId = 4;

// Stage 1: Root and health endpoints
app.get('/', (req, res) => {
  res.json({ name: 'Task API', version: '1.0', endpoints: ['/tasks'] });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Stage 2: Read - list and single task
app.get('/tasks', (req, res) => {
  res.json(tasks);
});

app.get('/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const task = tasks.find(t => t.id === taskId);
  
  if (!task) {
    return res.status(404).json({ error: `Task ${taskId} not found` });
  }
  
  res.json(task);
});

// Stage 3: Create - POST a new task
app.post('/tasks', (req, res) => {
  const { title } = req.body;
  
  // Validate input
  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required and cannot be empty' });
  }
  
  const newTask = {
    id: nextId++,
    title: title.trim(),
    done: false
  };
  
  tasks.push(newTask);
  res.status(201).json(newTask);
});

// Stage 4: Update & Delete
app.put('/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) {
    return res.status(404).json({ error: `Task ${taskId} not found` });
  }
  
  const { title, done } = req.body;
  
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: 'Request body cannot be empty' });
  }
  
  // Update fields if provided
  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    tasks[taskIndex].title = title.trim();
  }
  
  if (done !== undefined) {
    if (typeof done !== 'boolean') {
      return res.status(400).json({ error: 'done must be a boolean' });
    }
    tasks[taskIndex].done = done;
  }
  
  res.json(tasks[taskIndex]);
});

app.delete('/tasks/:id', (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  
  if (taskIndex === -1) {
    return res.status(404).json({ error: `Task ${taskId} not found` });
  }
  
  tasks.splice(taskIndex, 1);
  res.status(204).send(); // 204 No Content
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
