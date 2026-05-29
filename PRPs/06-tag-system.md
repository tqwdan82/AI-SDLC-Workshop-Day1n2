# PRP 06 - Tag System

## Overview
Add reusable color tags and many-to-many associations with todos.

## User Stories
- As a user, I can create and manage custom tags.
- As a user, I can assign multiple tags to a todo.
- As a user, I can filter todos by tag.

## Technical Requirements
- Tables: `tags`, `todo_tags`.
- Endpoints: tags CRUD + todo-tag attach/detach.
- Enforce unique tag name per user.
- UI: tag manager and tag badges.

## Acceptance Criteria
- Tags can be created with custom color.
- Editing tag updates appearance on all linked todos.
- Tag filter shows only matched todos.

## Testing Requirements
- E2E: create/edit/delete tag.
- E2E: assign tag to todo.
- E2E: filter by tag.
