# W3 A1 - CRUD API with SQLite Database

A RESTful API for managing tasks, built with Express.js and SQLite as part of the W3 A1 assignment. 

## What changed from W2?
Instead of an in-memory array that is erased when the server restarts, we are now using a real SQL database (SQLite) for persistence!
- **Why SQLite was chosen**: SQLite requires no setup, no external server, and stores all its data directly into a single file on your disk. It's incredibly fast and perfect for lightweight applications.
- **Where the database file is stored**: A file named `tasks.db` is created in the root of this project folder when you run the application.

## Installation and Running

You can run the API locally using Node.js. 

```bash
npm install   # or bun install
node index.js
```

*(Note: We are using Node.js's built-in `node:sqlite` module which comes pre-installed in Node v22.5.0 and above. This avoids the C++ build tools error often encountered with `better-sqlite3` on Windows!)*

The server will start on port 3000, and it will automatically create the `tasks.db` database and insert 3 sample tasks if it's empty.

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

## Exploring SQLite manually

You can explore your new database using any SQLite viewer like **DB Browser for SQLite**.

Example SQL Query you can execute inside the viewer:
```sql
SELECT * FROM tasks WHERE done = 1;
```
*(This returns only completed tasks)*

> ![sqlite view](image-1.png)

## Swagger UI Documentation

You can view and test the API visually via Swagger UI by navigating to:
**http://localhost:3000/docs**
