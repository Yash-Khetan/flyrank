require('dotenv').config();
const express = require('express');
const { createClient } = require('redis');
const { PostgresTaskRepository, InMemoryTaskRepository } = require('./repository');
const TaskService = require('./service');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Set up Repository and Service (Swapping InMemoryTaskRepository for PostgresTaskRepository)
const dbUrl = process.env.DATABASE_URL;

// This proves the architecture works - we just changed the implementation class!
const repository = new PostgresTaskRepository(dbUrl);
// To revert back to in-memory, you would just do: 
// const repository = new InMemoryTaskRepository();

const taskService = new TaskService(repository);

// Redis connection (Stretch goal)
let redisClient;
if (process.env.REDIS_URL) {
  redisClient = createClient({ url: process.env.REDIS_URL });
  redisClient.on('error', err => console.error('Redis Client Error', err));
  redisClient.connect().then(() => console.log('Connected to Redis')).catch(console.error);
}

// Routes
app.get('/health', async (req, res) => {
  let redisStatus = 'disconnected';
  let response = 'no redis';
  if (redisClient && redisClient.isReady) {
    redisStatus = 'connected';
    response = await redisClient.ping(); // Stretch: ping Redis from app
  }
  res.json({ status: 'ok', database: 'postgres', redis: redisStatus, redisresponse: response });
});

app.get('/tasks', async (req, res) => {
  const tasks = await taskService.getAllTasks();
  res.json(tasks);
});

app.get('/tasks/:id', async (req, res) => {
  const task = await taskService.getTask(parseInt(req.params.id, 10));
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

app.post('/tasks', async (req, res) => {
  try {
    const task = await taskService.createTask(req.body.title);
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/tasks/:id', async (req, res) => {
  const task = await taskService.updateTask(parseInt(req.params.id, 10), req.body);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

app.delete('/tasks/:id', async (req, res) => {
  const success = await taskService.deleteTask(parseInt(req.params.id, 10));
  if (!success) return res.status(404).json({ error: 'Task not found' });
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
