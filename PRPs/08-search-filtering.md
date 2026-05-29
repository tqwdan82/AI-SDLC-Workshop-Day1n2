# PRP 08 - Search and Filtering

## Overview
Support real-time search and combined filtering for faster todo navigation.

## User Stories
- As a user, I can search by title in real time.
- As a user, I can combine search with priority/tag filters.
- As a user, I can clear all filters quickly.

## Technical Requirements
- Case-insensitive text search.
- Debounced input (~300ms).
- Combined filter logic with AND semantics.
- Empty-state UI when no results.

## Acceptance Criteria
- Search updates without submit button.
- Combined filters return correctly intersected results.
- Clear-all returns full dataset.

## Testing Requirements
- E2E: search by title.
- E2E: combine search + priority filter.
- E2E: clear filters.
