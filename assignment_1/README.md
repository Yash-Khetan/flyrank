# Assignment 1 - Express HTTP Server

A basic Node.js API server built with Express.

## Requirements

- Node.js (v18+) or Bun

## Installation

Install dependencies:

```bash
npm install
```

Or using Bun:

```bash
bun install
```

## Running the Server

Start the server:

```bash
npm start
```

Or directly with Node / Bun:

```bash
node server.js
# or
bun server.js
```

The server listens on `http://localhost:3000`.

## Endpoints

### `GET /home`
Returns a welcome message.

**Example Response:**
```json
{
  "success": true,
  "message": "Welcome to the home page"
}
```

### `GET /health`
Checks whether the server is running.

**Example Response:**
```json
{
  "status": "OK"
}
```
