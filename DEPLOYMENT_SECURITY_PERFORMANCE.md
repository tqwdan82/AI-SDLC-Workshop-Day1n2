# Deployment, Security, and Performance Documentation

This document captures the deployment, security, and performance implementation details for the current Todo App architecture:
- Backend service: `todo-app` (Express + SQLite)
- Frontend service: `todo-app-frontend` (Next.js 16, API proxy layer)

## 1) Deployment

### 1.1 Service Topology
- `todo-app` runs as the API backend on port `3001`.
- `todo-app-frontend` runs as the web frontend on port `3000`.
- Frontend API routes (`app/api/**`) proxy to backend URL via `TODO_BACKEND_URL` (default `http://localhost:3001`).

### 1.2 Local Deployment

Backend:
```bash
cd todo-app
npm install
npm run dev
```

Frontend:
```bash
cd todo-app-frontend
npm install
npm run dev
```

### 1.3 Environment Variables

Backend (`todo-app`):
- `PORT` (optional): backend server port; defaults to `3001`.

Frontend (`todo-app-frontend`):
- `TODO_BACKEND_URL` (optional): base URL for backend API; defaults to `http://localhost:3001`.

### 1.4 Production Deployment Guidance

Recommended deployment model:
- Deploy `todo-app` as a long-running Node service with persistent disk.
- Deploy `todo-app-frontend` as a separate Next.js service.
- Set `TODO_BACKEND_URL` in frontend runtime to backend public URL.

Build commands:
- Backend: `npm install && npm run dev` (or use process manager with `node server.js`)
- Frontend: `npm install && npm run build && npm start`

### 1.5 Vercel Notes
- `todo-app-frontend` can run on Vercel.
- `todo-app` should be hosted on a separate persistent service (SQLite needs stable filesystem).
- Set frontend environment variable `TODO_BACKEND_URL` to backend URL.

### 1.6 Railway Notes
- Suitable for both services.
- Backend should run with persistent volume for SQLite database file.
- Frontend points to backend using `TODO_BACKEND_URL`.

## 2) Security

### 2.1 Current Security Posture
- SQL injection risk reduced through prepared statements in `todo-app/server.js`.
- Cascading deletes and relational constraints enabled via `PRAGMA foreign_keys = ON`.
- Cookie-based session gate in frontend middleware for route protection (workshop mode).

### 2.2 Gaps and Risks
- Authentication is simulated in frontend; no production-grade WebAuthn or JWT backend yet.
- Session cookie is not HTTP-only because it is client-side generated in workshop mode.
- No rate limiting.
- CORS currently permissive.
- No CSRF protections for cookie-authenticated endpoints.

### 2.3 Required Improvements for Production
1. Implement real auth service (WebAuthn + signed server-side session/JWT).
2. Replace client-set cookie with HTTP-only, `Secure`, `SameSite=Lax/Strict` cookies.
3. Restrict CORS to known origins.
4. Add rate limiting for auth, import, and write-heavy routes.
5. Add structured security logging and suspicious-activity monitoring.
6. Add payload size and schema validation at route boundaries.

## 3) Performance

### 3.1 Current Performance-Oriented Choices
- SQLite indexes on todo due-date and relation tables.
- Bulk relationship fetches for subtasks and tag links.
- Server-side filtering and ordering in core todo query.
- Frontend filtering performed on already-fetched set for responsive UX.

### 3.2 Observed Baseline (Development)
- Frontend `npm run build` succeeds.
- Playwright E2E suite executes and passes (5 tests).
- No formal benchmark run yet for API p95 latency or frontend FCP/TTI.

### 3.3 Gaps Against Evaluation Targets
- No automated perf budget checks.
- No Lighthouse report artifacts.
- No load test for API response distributions.
- No bundle-size budget gating in CI.

### 3.4 Recommended Performance Plan
1. Add Lighthouse CI for core routes (`/`, `/calendar`, `/login`).
2. Add API benchmark script for read/write endpoints and track p50/p95/p99.
3. Add profiling for import/export operations on larger datasets.
4. Introduce pagination or windowed rendering if todo volume grows.
5. Add CI thresholds for bundle size and route timing.

## 4) Validation Checklist Snapshot

Deployment:
- Local two-service startup documented and verified.
- Environment variable usage documented.

Security:
- Prepared statements and foreign key constraints present.
- Production auth/session hardening remains pending.

Performance:
- Basic query indexing present.
- Formal performance testing and budgets pending.
