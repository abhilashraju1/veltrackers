# VELTRACKERS — Remaining Release Blockers & Pending Owner Decisions

**Document ID:** VEL-DOC-23  
**Phase:** VEL.05I — Complete Security & Regression Verification  

---

## 1. Repository & Operational Release Blockers (Outside Code-Only Synthetic Scope)

| Blocker | Related Defect / Decision | Current State | Required Action Before Production Launch |
|---|---|---|---|
| **Tracked SQLite DB files in Git** | `DEF-C09` / `DEC-17` | `apps/api/data/*.db*` remain tracked in Git (`master`); `.gitignore` updated for future untracked files | Owner decision (`DEC-17`) to `git rm --cached` and/or purge history |
| **Production secrets provisioning** | `DEF-C05`, `DEF-C06` | `wrangler.test.jsonc` uses test-only secrets; production `AUTH_SECRET` & `STRIPE_WEBHOOK_SECRET` not deployed | Configure `wrangler secret put AUTH_SECRET` and `STRIPE_WEBHOOK_SECRET` before Worker deployment |
| **Existing staff password & credential rotation** | `DEF-C03`, `DEF-C04` / `DEC-15` | PBKDF2-SHA256 verified in synthetic DB; existing `veltrackers-db` users untouched | Run additive migration (`0005`) and rotate staff credentials when approved |
| **Additive D1 schema migration & FK backfill** | `DEF-C07`, `DEF-C08`, `DEF-H01`, `DEF-H06`, `DEF-H10` / `DEC-15` | Code-level mitigations verified; existing `veltrackers-db` schema untouched | Owner approval (`DEC-15`) for `0005` (`booking_id` FK, `installer_id` FK, unique `invoices.quote_id`, `customer_access` revocation) |
| **Customer historical un-tokenized links** | `DEF-C07`, `DEF-C08` / `DEC-06` | `/track`, `/quote/[id]`, `/invoice/[id]`, `/feedback/[id]` require `?token=` or staff session | Owner decision (`DEC-06`) on token issuance/re-send for existing historical bookings/quotes |
| **Stripe Checkout activation** | `DEF-C06` / `DEC-05` | Signed `POST /api/payments/webhook` and staff-only `POST /api/payments/confirm` verified synthetically | Owner approval (`DEC-05`) + live Stripe account keys |
| **Transactional email/SMS delivery** | `DEF-H11` / `DEC-07` | `recordNotificationSafely` logs `:LOG_ONLY` (`delivered: false`) with duplicate suppression | Owner approval (`DEC-07`) for Resend/Postmark/SMS provider |
| **Hardware tracker device key provisioning** | `DEF-C02` / `DEC-13` | `X-Device-Key` per-IMEI verification & replay protection verified synthetically | Owner approval (`DEC-13`) + provisioning `device_key_hash` per physical tracker |
| **RBAC policy for `OFFICE_ADMIN` product delete** | `DEF-H01` | Restricted to `OWNER_ADMIN` / `PLATFORM_ADMIN` in `ROLE_PERMISSIONS` | Owner confirmation on whether `OFFICE_ADMIN` should ever delete products |
| **Login rate limiting & auth hardening** | `DEF-C03`–`C05` | PBKDF2-SHA256 & fail-closed `AUTH_SECRET` verified synthetically | Add edge/D1 login rate limiting & lockout policy before public launch |
| **Customer token recovery & revocation** | `DEF-C07`, `DEF-C08` | Scoped HMAC `customer_access` tokens verified | Implement token re-issuance & DB-backed revocation (`DEC-06`/`DEC-15`) |
| **Stable customer/installer/booking FKs** | `DEF-H01`, `DEF-H10` | `DEF-H10` narrowed to `(customer_name, vehicle_reg, product_name)` (partially unresolved until FK migration) | Apply `0005` (`booking_id`, `customer_id`, `installer_id` FKs) under `DEC-15` |
| **Outstanding API compatibility decisions** | `DEC-16` | Compatibility matrix documented | Owner sign-off on `DEC-16` contract changes |
| **Hardware compatibility** | `DEC-13` | Synthetic `X-Device-Key` & payload bounds verified | Verify physical tracker firmware compatibility & device key provisioning |
| **Full automated browser & a11y testing** | `DEF-U16` | Node API regression (`84/84`) + headless Chrome screenshot/DOM checks | Owner approval of Playwright + `@axe-core/playwright` for full E2E/WCAG automation |
| **Frontend UI/UX, Accessibility & E2E Phases** | `DEF-H12`, `DEF-U01`–`DEF-U16` | VEL.06 covers homepage & navigation; VEL.07–VEL.15 deferred | Execute VEL.07+ sequentially after VEL.06 acceptance |

## 2. Pre/Post Business Database Integrity Note

- **Limitation:** Pre-VEL.05A only record counts (`users: 5`, `customers: 11`, `bookings: 6`, `quotations: 11`, `orders: 8`, `invoices: 8`, `installations: 8`, `trucks: 10`, `products: 138`) were captured for non-product business tables rather than row-level hashes.
- **Cryptographic File Evidence:** Local D1 SQLite file `apps/api/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/9ba2b04bf514d9facfd57ed57d849e77241a7adc99d1c1545d06688b43d84248.sqlite` (`442,368` bytes, LastWriteTime `2026-12-02 16:50:04`, SHA-256 `BC8811CA5A484457A0D6B5C0BD47924C57F7BB7D025944BF23D12DEF86240356`) confirms zero writes occurred during VEL.05B–VEL.05I or prior to VEL.06.
