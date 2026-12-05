# VELTRACKERS — Regression & Security Test Plan

**Document ID:** VEL-DOC-19  
**Phase:** VEL.05A — Isolated Testing Environment & Application Regression Foundation  

---

## 1. Existing Functionality Baseline Suite (`tests/api-baseline.test.mjs`)

| Test ID | Scope | Expected Result (VEL.05A) |
|---|---|---|
| **T-01** | `GET /api/health` | PASS (`200`, `cloudflare-d1`) |
| **T-02** | `GET /api/products` (`ACTIVE` only, `DRAFT` excluded) | PASS (`total = 4`) |
| **T-03** | Product filters (`install=with`, `install=without`, `q`) | PASS |
| **T-04** | `GET /api/products/test-fitted-s5-tracker` | PASS (`200`, `TEST-FIT-01`) |
| **T-05** | `GET /api/crm/overview` unauthenticated | PASS (`401`) |
| **T-06** | `POST /api/auth/login` with synthetic `OWNER_ADMIN` | PASS (`200` + token) |
| **T-07** | `GET /api/crm/overview` authenticated | PASS (`200` + synthetic counts) |
| **T-08** | `GET /api/availability` | PASS (`isBookable = true`) |
| **T-09** | `GET /api/quotes/TEST-Q-01`, `/bookings/TEST-BK-01`, `/invoices/TEST-INV-01` | PASS (`200`) |
| **T-10** | `PATCH /api/installations/TEST-JOB-01` | PASS (`200`, `IN_PROGRESS`) |
| **T-11** | `GET /api/fleet/telemetry?mode=demo` | PASS (`DEMO-TRK-01`) |

---

## 2. Security Regression Coverage Plan (VEL.05B Targets)

| Defect IDs | Test Case | VEL.05A Status | VEL.05B Target |
|---|---|---|---|
| **DEF-C01** | `GET /api/fleet/telemetry?mode=live` requires `fleet:read_live` (`401`/`403`) | **VEL.05D Synthetic Verified (`Fleet-05`–`09`, `T-12`)**; prod deploy pending | `401` / `403` |
| **DEF-C02** | `POST /api/telemetry/ingest` requires `X-Device-Key` bound per IMEI | **VEL.05D Synthetic Verified (`Fleet-10`–`22`)**; hardware `DEC-13` pending | `401` / `403` |
| **DEF-C03 / C04** | Hashed passwords & no plaintext/default fallback | **VEL.05B Synthetic Verified (`Auth-01`–`Auth-08`, `Auth-19`)**; prod migration pending | PBKDF2-SHA256 verified |
| **DEF-C05** | Missing/invalid `AUTH_SECRET` fails closed | **VEL.05B Synthetic Verified (`Auth-09`, `Auth-10`, `Auth-20`)**; prod secret pending | `500` / refuse sign |
| **DEF-C06** | `POST /api/payments/confirm` (`crm:write`) + signed `POST /api/payments/webhook` | **VEL.05G Synthetic Verified (`G-01`–`G-04`)**; `DEC-05` pending | `401/403` + Stripe webhook |
| **DEF-C07 / C08** | Public `/quotes`, `/bookings`, `/invoices` require scoped token or staff auth | **VEL.05C Synthetic Verified (`Authz-12`–`Authz-15`)**; historical link migration pending | `401`/`403` without token |
| **DEF-H01** | RBAC + DB role check + `INSTALLER_OWN` job scoping | **VEL.05C Synthetic Verified (`Authz-01`–`Authz-11`)**; `installer_id` FK pending | `403` |
| **DEF-H02** | Public `GET /api/products` omits `costPrice` | **VEL.05E Synthetic Verified (`E-01`, `E-02`, `T-13`)** | `costPrice` omitted |
| **DEF-H03** | Public `GET /api/products/{draftSlug}` | **VEL.05E Synthetic Verified (`E-03`, `T-14`)** | `404` |
| **DEF-H04 / H05** | Atomic stock & slot conflict enforcement | **VEL.05F Synthetic Verified (`F-01`–`F-04`)** | `409 Conflict` |
| **DEF-H06–H10, H13** | Idempotent invoices, server-side pricing, `ISSUED` status, narrowed lookup, `installers` alignment | **VEL.05E–H Synthetic Verified (`E-04`–`E-07`, `F-05`, `G-03`, `G-05`, `H-01`, `H-02`)** | `84/84` PASS |
