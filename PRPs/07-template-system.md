# PRP 07 - Template System

## Overview
Allow users to save todos as templates and create new todos from templates.

## User Stories
- As a user, I can save a frequently used todo setup as a template.
- As a user, I can reuse a template to create a new todo quickly.

## Technical Requirements
- Table: `templates`.
- Endpoints: template CRUD and `POST /api/templates/:id/use`.
- Save recurring/priority/reminder metadata and subtasks JSON.

## Acceptance Criteria
- Template can be saved from existing todo metadata.
- Using template creates a new todo with copied settings.

## Testing Requirements
- E2E: save template.
- E2E: create todo from template.
