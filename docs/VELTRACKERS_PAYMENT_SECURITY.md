# VELTRACKERS — Payment Security Specification (VEL.05G)

**Document ID:** VEL-DOC-36  
**Phase:** VEL.05G — Payment & Invoice Integrity  

---

## 1. Payment Confirmation Hardening (`DEF-C06`)
- `POST /api/payments/confirm` now requires authenticated staff (`crm:write`: `OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`). Unauthenticated callers receive `401`; `INSTALLER_OWN` receives `403`.
- Validates `currency === 'GBP'`, `q.total > 0`, and `amount === q.total` (`400` on mismatch).
- Records `staff.email` in `audit_logs`.

## 2. Signed Webhook Foundation (`POST /api/payments/webhook`)
- Verifies `Stripe-Signature` HMAC-SHA256 (`t=<ts>,v1=<sig>`) against `c.env.STRIPE_WEBHOOK_SECRET` (`401` on missing/invalid signature).
- Validates `checkout.session.completed`, `payment_status === 'paid'`, `currency === 'gbp'`, and `amount_total === Math.round(q.total * 100)`.
