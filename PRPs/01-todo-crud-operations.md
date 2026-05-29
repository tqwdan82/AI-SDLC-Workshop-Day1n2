# PRP 01 - Todo CRUD Operations

## Overview
Implement the core todo lifecycle: create, read, update, and delete todos with Singapore-time aware due date validation.

## User Stories
- As a user, I can create a todo with a required title.
- As a user, I can edit a todo title, due date, and status.
- As a user, I can delete a todo with confirmation.
- As a user, I can view todos grouped by Overdue, Active, and Completed.

## Technical Requirements
- API endpoints: `POST /api/todos`, `GET /api/todos`, `GET /api/todos/:id`, `PUT /api/todos/:id`, `DELETE /api/todos/:id`.
- Validate title: trimmed, non-empty.
- Validate due date: minimum 1 minute in the future (Singapore time).
- Persist fields: id, title, completed, due_date, created_at, updated_at.
- Sort active todos by due date ascending.

## Acceptance Criteria
- Todo can be created with only title.
- Todo can be edited and deleted from UI.
- Overdue todos appear in a dedicated section.
- Completed todos are visually separated.

## Testing Requirements
- E2E: create title-only todo.
- E2E: edit todo title.
- E2E: toggle completion state.
- E2E: delete todo.
- E2E: reject past due date.
