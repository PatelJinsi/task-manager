# Task Manager API

A simple Task Management REST API built with Node.js, Express, and MongoDB.

## Features

- Create tasks with `title`, `description`, and optional `date`
- List all tasks
- Edit task details
- Mark a task as completed
- Delete tasks
- Validation + graceful error responses

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
copy .env.example .env
```

3. Add your MongoDB URI in `.env`:

```env
MONGODB_URI=mongodb+srv://jinsu_21:Jinsi2104@cluster0.r77qocf.mongodbnet/?appName=Cluster0
PORT=3000
```

4. Start the server:

```bash
npm run dev
```

5. Open the frontend:

```text
http://localhost:3000/
```

## API Endpoints

### Health

- `GET /health`

### Tasks

- `POST /api/tasks`
  - Body:
    ```json
    {
      "title": "Finish interview task",
      "description": "Implement Node.js task manager",
      "date": "2026-06-15"
    }
    ```

- `GET /api/tasks`

- `PATCH /api/tasks/:id`
  - Body (any of these):
    ```json
    {
      "title": "Updated title",
      "description": "Updated description",
      "date": "2026-06-20"
    }
    ```

- `PATCH /api/tasks/:id/complete`

- `DELETE /api/tasks/:id`

## Validation Rules

- `title` is required when creating tasks and cannot be empty.
- `title`, if provided during update, cannot be empty.
- `date`, if provided, must be a valid date in `YYYY-MM-DD` format.
- A task cannot be marked complete if it is already completed.
- Invalid task IDs return a `400` response.

## Test

```bash
npm test
```
