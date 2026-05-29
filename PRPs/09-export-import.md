# PRP 09 - Export and Import

## Overview
Provide backup and restore of todo data through JSON files.

## User Stories
- As a user, I can export all my todo data to JSON.
- As a user, I can import JSON data and restore todos.

## Technical Requirements
- Endpoints: `GET /api/todos/export`, `POST /api/todos/import`.
- Export includes todos and linked entities.
- Import validates schema/version and remaps IDs.
- Handle tag conflicts by reusing existing names.

## Acceptance Criteria
- Export produces valid JSON.
- Import restores data relationships.
- Invalid payloads return clear errors.

## Testing Requirements
- E2E: export file download.
- E2E: import valid data.
- E2E: reject invalid JSON.
