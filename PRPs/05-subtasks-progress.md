# PRP 05 - Subtasks and Progress Tracking

## Overview
Enable subtasks under each todo with progress visualization.

## User Stories
- As a user, I can add multiple subtasks to a todo.
- As a user, I can check/uncheck subtasks.
- As a user, I can see completion progress for subtasks.

## Technical Requirements
- Table: `subtasks` with `todo_id` foreign key and cascade delete.
- Endpoints: create/update/delete subtasks.
- UI: expandable subtasks panel.
- Progress formula: completed/total * 100.

## Acceptance Criteria
- Subtasks can be added, toggled, and removed.
- Deleting parent todo deletes all subtasks.
- Progress bar updates immediately after toggles.

## Testing Requirements
- E2E: add and toggle subtasks.
- E2E: progress bar updates.
- E2E: cascade delete behavior.
