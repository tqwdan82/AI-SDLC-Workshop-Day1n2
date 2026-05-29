# PRP 10 - Calendar View

## Overview
Display todos on a monthly calendar with Singapore holiday context.

## User Stories
- As a user, I can see due dates on a month grid.
- As a user, I can move between months and jump to today.
- As a user, I can inspect all todos for a selected day.

## Technical Requirements
- Route: `/calendar`.
- API endpoint: `GET /api/holidays`.
- Month grid generation with Sun-Sat headers.
- URL state format: `?month=YYYY-MM`.

## Acceptance Criteria
- Calendar renders current month by default.
- Due-date todos appear on correct day cells.
- Navigation (prev/next/today) updates view correctly.

## Testing Requirements
- E2E: month navigation.
- E2E: todo visible on due date.
