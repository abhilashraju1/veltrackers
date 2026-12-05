# VELTRACKERS Notification Architecture (VEL.05H)

## 1. Provider-Neutral Notification Interface

- Implemented in `apps/api/src/notifications.ts` via `recordNotificationSafely(db, toEmail, subject, body, type)`.
- Returns a structured `NotificationResult`:
  - `requested`: `boolean`
  - `delivered`: `boolean` (`false` while external email/SMS providers remain disabled pending `DEC-07`)
  - `status`: `'LOGGED_ONLY' | 'DELIVERED' | 'FAILED'`
  - `duplicateSkipped`: `boolean`

## 2. Honest Delivery & Duplicate Suppression

- External email/SMS providers remain **disabled** until owner approval (`DEC-07`).
- Every notification attempt is recorded in `email_logs` with `type` suffixed by `:LOG_ONLY` and returns `status: 'LOGGED_ONLY'` and `delivered: false` so callers never falsely claim an email was delivered.
- Duplicate suppression checks `email_logs` for an existing `(to_email, subject, type:LOG_ONLY)` row before inserting; repeated triggers return `duplicateSkipped: true`.
- `POST /api/bookings` and `PATCH /api/installations/{id}/finish` in `apps/api/src/worker.ts` wire `logEmail` through `recordNotificationSafely` and include `notification` and tokenized `feedbackUrl` in their responses.
