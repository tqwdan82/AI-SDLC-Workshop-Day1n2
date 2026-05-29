# PRP 04 - Reminders and Notifications

## Overview
Provide browser reminders for todos with due dates.

## User Stories
- As a user, I can enable browser notifications.
- As a user, I can select reminder timing before due date.
- As a user, I receive exactly one reminder for each configured todo instance.

## Technical Requirements
- Fields: `reminder_minutes`, `last_notification_sent`.
- Endpoint: `GET /api/notifications/check` returns todos ready for reminder.
- Polling interval: 30 seconds in client.
- Duplicate prevention using `last_notification_sent` update after send.

## Acceptance Criteria
- Reminder options available only when due date exists.
- Notification appears near configured reminder time.
- No duplicate reminder for same todo occurrence.

## Testing Requirements
- Manual: permission prompt + browser notification.
- E2E: reminder badge appears.
- API: check endpoint returns only due reminders.
