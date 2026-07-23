# W2 A1 - CRUD API

A simple RESTful API for managing tasks, built with Express.js as part of the W2 A1 assignment.

## Features
- In-memory data storage (no database yet).
- Full CRUD operations (Create, Read, Update, Delete) for tasks.
- OpenAPI/Swagger documentation included.

## Installation and Running

You can run the API locally using `node`. Make sure you have Node.js installed.

```bash
npm install   # or `bun install` if using bun
node index.js
```

The server will start on port 3000.

## Endpoints

| CRUD operation | HTTP method | Endpoint | Meaning |
|---|---|---|---|
| Read (Meta) | GET | `/` | Returns API metadata |
| Read (Health) | GET | `/health` | Returns health status (`ok`) |
| Read (All) | GET | `/tasks` | List all tasks |
| Read (One) | GET | `/tasks/:id` | Get task by ID |
| Create | POST | `/tasks` | Add a new task (requires `title` in body) |
| Update | PUT | `/tasks/:id` | Update task's title/done status |
| Delete | DELETE | `/tasks/:id` | Remove task by ID |

## Example `curl` Output

**Creating a new task:**
```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk"}'
```

**Output:**
```
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 46
ETag: W/"2e-HwP9K8u9kK7k12345..."
Date: ...
Connection: keep-alive
Keep-Alive: timeout=5

{"id":4,"title":"Buy milk","done":false}
```

## Swagger UI Documentation

You can view and test the API visually via Swagger UI by navigating to:
**http://localhost:3000/docs**

> **Note:** Include a screenshot of your Swagger UI here (e.g., `![Swagger UI](screenshot.png)`).

## AI vs Me (Optional Rematch)
If you do the Stage 7 bonus, you can document the differences between this hand-built version and the AI-generated version here!
