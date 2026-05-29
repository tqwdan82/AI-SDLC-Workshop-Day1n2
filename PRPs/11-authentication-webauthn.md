# PRP 11 - Authentication (WebAuthn)

## Overview
Implement passwordless authentication with WebAuthn passkeys and JWT-backed sessions.

## User Stories
- As a user, I can register with a passkey.
- As a user, I can log in with a passkey.
- As a user, I can log out and end my session.

## Technical Requirements
- Auth endpoints: register-options/register-verify/login-options/login-verify/logout/me.
- Tables: `users`, `authenticators`.
- Session cookie: HTTP-only, secure in production, 7-day expiry.
- Middleware protection for authenticated routes.

## Acceptance Criteria
- Registration and login complete successfully using passkeys.
- Protected routes redirect unauthenticated users.
- Logout invalidates session immediately.

## Testing Requirements
- E2E: register with virtual authenticator.
- E2E: login with existing credential.
- E2E: protected route redirect behavior.
