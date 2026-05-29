# PRP 02 - Priority System

## Overview
Add `high`, `medium`, and `low` priorities to todos, with color-coded display and priority-based sorting/filtering.

## User Stories
- As a user, I can assign a priority during create/edit.
- As a user, I can quickly identify priority from badges.
- As a user, I can filter list by priority.

## Technical Requirements
- Data field: `priority` with allowed values `high|medium|low`.
- Default priority: `medium`.
- API-level validation and normalization.
- UI dropdown for create/edit and filter.
- Sort order: high, medium, low, then due date.

## Acceptance Criteria
- Todos show visible priority badges.
- Priority filter reduces visible results correctly.
- Invalid priorities are rejected with `400`.

## Testing Requirements
- E2E: create one todo for each priority.
- E2E: edit priority.
- E2E: filter by priority.
