# Todo App (QW Version)

This is a lightweight workshop implementation aligned with the project evaluation goals.

## Included
- Todo CRUD API and UI
- Priority system (high/medium/low)
- Recurring todos with next-instance creation on completion
- Search and priority filtering
- Overdue/Active/Completed grouping
- SQLite persistence (`todos.db`)

## Run

```bash
npm install
npm run dev
```

Backend runs on http://localhost:3001 by default.

## API
- `GET /api/todos`
- `GET /api/todos/:id`
- `POST /api/todos`
- `PUT /api/todos/:id`
- `DELETE /api/todos/:id`
- `POST /api/todos/:id/subtasks`
- `PUT /api/subtasks/:id`
- `DELETE /api/subtasks/:id`
- `GET/POST/PUT/DELETE /api/tags`
- `POST/DELETE /api/todos/:id/tags`
- `GET/POST/PUT/DELETE /api/templates`
- `POST /api/templates/:id/use`
- `GET /api/todos/export`
- `POST /api/todos/import`
- `GET /api/holidays`
