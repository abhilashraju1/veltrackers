# VELTRACKERS — Payment Provider Integration Plan

**Document ID:** VEL-DOC-38  
**Phase:** VEL.05G — Payment & Invoice Integrity  
**Status:** Pending Owner Approval (`DEC-05`)  

---

## 1. Production Prerequisites
1. Approve Stripe Checkout (`DEC-05`).
2. Provision `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` via `wrangler secret put`.
3. Add `POST /api/payments/checkout-session` creating server-authoritative Stripe Checkout sessions with `metadata.quoteId`.
4. Add `UNIQUE(quote_id)` and `stripe_event_id` replay table in `0005` migration (`DEC-15`).
