# VELTRACKERS — Payment Experience & Security Architecture (VEL.09B)

**Document ID:** VEL-DOC-39  
**Phase:** VEL.09B — Payment Experience & Secure Payment Foundation  

---

## 1. Activation Status (`DEC-05` Pending)

Stripe Checkout activation remains **pending owner approval (`DEC-05`)**. No live or external test-mode Stripe transactions are executed, and no unverified public payment confirmation button is exposed.

## 2. Payment Presentation & Security Controls

- **White-First Payment Summary (`/quote/[id]` & `/track`):** Displays authoritative `Subtotal (ex VAT)`, `UK VAT (20%)`, `Total`, GBP currency, and honest `Payment Pending` vs `Verified Payment Received` state.
- **Least-Privilege Financial Permission Proposal:** Currently `POST /api/payments/confirm` requires `crm:write`. For production hardening, a dedicated `payments:confirm` permission is proposed for finance/owner roles (`OWNER_ADMIN` / `PLATFORM_ADMIN`), pending owner approval.
- **Server Protections Verified (`tests/payment-invoice-security.test.mjs`):** Staff-only `payments/confirm`, GBP/amount validation (`400`), signed `POST /api/payments/webhook` (`401` on bad signature), idempotent invoice creation, and `ISSUED` status on unpaid installation completion (`G-01`–`G-05`).
