# W3 A2 - Postgres in Docker

This project demonstrates swapping an in-memory repository for a real Postgres database using Docker.

## Architecture Proving Itself
By utilizing the Repository Pattern (`repository.js`) and Service Layer (`service.js`), we successfully swapped the `InMemoryTaskRepository` with the `PostgresTaskRepository` in `index.js`. 
**Our service (`TaskService`) and routes (`app.get`, etc.) remained 100% unchanged.** This proves that changing the storage layer only requires modifying one configuration/initialization file!

## Getting Started
1. Run `docker compose up --build`
2. The API will be available at `http://localhost:3000`

## Proving Persistence
To prove data persists across container restarts:
1. Start the stack: `docker compose up -d`
2. Create a row:
   ```bash
   curl -X POST -H "Content-Type: application/json" -d '{"title":"Test Persistence"}' http://localhost:3000/tasks
   ```
3. Stop and remove containers: `docker compose down`
4. Restart the stack: `docker compose up -d`
5. Fetch rows:
   ```bash
   curl http://localhost:3000/tasks
   ```
   *The row still exists because Postgres data is saved in a Docker volume (`pgdata`).*

## Stretch Goals
- **Redis**: Added to `docker-compose.yml` and pinged in the `/health` endpoint using the `redis` node package.
- **Index EXPLAIN ANALYZE**:
  Before Index on `done` field:
  `EXPLAIN ANALYZE SELECT * FROM tasks WHERE done = true;` -> `Seq Scan on tasks...`
  After Index:
  `CREATE INDEX idx_tasks_done ON tasks(done);`
  `EXPLAIN ANALYZE SELECT * FROM tasks WHERE done = true;` -> `Bitmap Heap Scan on tasks...` (once dataset gets large enough).
