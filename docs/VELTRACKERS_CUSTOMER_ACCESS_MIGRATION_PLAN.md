# VELTRACKERS — Customer Access Migration Plan

**Document ID:** VEL-DOC-27  
**Phase:** VEL.05C — Role-Based Access Control, Customer Privacy & Authorization  
**Status:** Pending Owner Approval (`DEC-06`, `DEC-15`, `DEC-16`)  

---

## 1. Migration Objectives

Enable existing/historical customers (whose bookings, quotes, or invoices were created before VEL.05C) to access `/track`, `/quote/[id]`, and `/invoice/[id]` securely without exposing PII to unauthenticated enumeration.

## 2. Proposed Migration Steps (Requires `DEC-06` & `DEC-15` Approval)

1. **Additive Schema Migration (`0005`):** Add `access_token_hash TEXT` and `access_token_expires_at TEXT` to `bookings`, `quotations`, and `invoices`.
2. **Backfill Historical Records:** Generate cryptographically random tokens for existing open records (hashed at rest) and dispatch updated tracking links once transactional email (`DEC-07`) is active.
3. **Revocation Support:** Allow `OWNER_ADMIN` / `OFFICE_ADMIN` to rotate/revoke compromised customer links in `apps/admin`.
4. **Backward Compatibility:** Retain stateless HMAC token verification during transition, then unify on revocable DB-verified tokens.
