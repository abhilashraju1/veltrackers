/**
 * Provider-Neutral Notification Interface (VEL.05H)
 * External email/SMS providers remain disabled until DEC-07 is approved.
 */

export interface NotificationResult {
  requested: boolean;
  delivered: boolean;
  status: 'LOGGED_ONLY' | 'DELIVERED' | 'FAILED';
  duplicateSkipped: boolean;
}

export async function recordNotificationSafely(
  db: D1Database,
  toEmail: string,
  subject: string,
  body: string,
  type: string,
): Promise<NotificationResult> {
  const existing = await db
    .prepare('SELECT id FROM email_logs WHERE to_email = ? AND subject = ? AND type = ? LIMIT 1')
    .bind(toEmail, subject, `${type}:LOG_ONLY`)
    .first();

  if (existing) {
    return {
      requested: true,
      delivered: false,
      status: 'LOGGED_ONLY',
      duplicateSkipped: true,
    };
  }

  await db
    .prepare('INSERT INTO email_logs (id, to_email, subject, body, type, sent_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(
      `eml-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      toEmail,
      subject,
      body,
      `${type}:LOG_ONLY`,
      new Date().toISOString(),
    )
    .run();

  return {
    requested: true,
    delivered: false,
    status: 'LOGGED_ONLY',
    duplicateSkipped: false,
  };
}
