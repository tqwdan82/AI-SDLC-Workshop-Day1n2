# PRP 03 - Recurring Todos

## Overview
Support recurring todos that automatically generate the next instance after completion.

## User Stories
- As a user, I can mark a todo as recurring.
- As a user, I can pick daily, weekly, monthly, or yearly recurrence.
- As a user, I get the next todo instance automatically when I complete a recurring todo.

## Technical Requirements
- Fields: `is_recurring` (boolean), `recurrence_pattern` (`daily|weekly|monthly|yearly`).
- Recurring todo must have a due date.
- On completion transition to `completed=true`, create next todo with incremented due date.
- Inherit metadata: title, priority, recurrence fields.

## Acceptance Criteria
- Completing recurring todo creates exactly one next instance.
- Next due date matches selected recurrence rule.
- Recurring indicator is visible in UI.

## Testing Requirements
- E2E: complete daily recurring todo, verify next date +1 day.
- E2E: complete weekly recurring todo, verify next date +7 days.
