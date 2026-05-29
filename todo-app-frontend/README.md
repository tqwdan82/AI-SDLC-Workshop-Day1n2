# Todo App Frontend (QW Version)

Next.js 16 frontend implementation generated from:
- `.github/copilot-instructions.md`
- `PRPs/01-11`

## Stack
- Next.js 16 + React 19 + TypeScript
- App Router (`app/`)
- Next.js API routes under `app/api/**` that proxy to SQLite backend

## Features Included
- Login flow with session cookie (`/login`)
- Todo CRUD with title validation
- Priority system (high/medium/low)
- Recurring todo generation on completion
- Reminder settings + browser notification polling
- Subtasks with progress bar
- Tag management + tag filtering
- Template save/use workflow
- Search and combined filtering
- Export/import JSON
- Calendar view (`/calendar`)

## Run

```bash
cd ../todo-app
npm install
npm run dev

# In a separate terminal:
cd todo-app-frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Notes
- Uses Singapore timezone helpers in `lib/timezone.ts`.
- Uses backend service at `http://localhost:3001` by default (override with `TODO_BACKEND_URL`).

## E2E Tests

```bash
cd todo-app-frontend
npx playwright install chromium
npm run test:e2e
```

## Unit Tests

```bash
cd todo-app-frontend
npm run test:unit
```

## Deployment, Security, Performance

See the project document:
- `DEPLOYMENT_SECURITY_PERFORMANCE.md`
