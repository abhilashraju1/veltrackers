# VELTRACKERS — Application Workflows (Current vs. Proposed)

**Document ID:** VEL-DOC-05  
**Phase:** VEL.02 — Master Requirements, Defect Register & Preservation Matrix  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (`master`)  

---

## 1. Overview

This document separates **Current Implemented Workflows** from **Proposed Enhanced Workflows** across all 17 core journeys. No unapproved pricing, tax, refund, payment, or scheduling policies are introduced—changes are explicitly marked as proposals pending Owner approval.

---

## 2. Core Customer & Operational Workflows

### 2.1 Customer Product Discovery & Vehicle Compatibility Checking
- **Current Workflow:** User visits `/` or `/products`. Hero reg/postcode bar (`apps/web/src/app/page.tsx:45-49`) ignores postcode and routes to `/products?install=with&q=<REG>`, which searches product names/SKUs for the registration string. Alternatively, user browses `Navbar` mega-menu or `/vehicles/[type]`.
- **Proposed Workflow:**
  1. User enters UK registration (or selects Make/Model/Year) + postcode in the **Vehicle Protection Finder**.
  2. Frontend validates UK reg format & postcode region (Bradford BD9 / West Yorkshire 1–3 day own-engineer SLA vs UK nationwide partner network).
  3. Routes to `/products?make=<MAKE>&postcode=<PC>` with recommended Thatcham S5, S7, Ghost-II, or Self-Install trackers highlighted.

### 2.2 Product Selection & Comparison
- **Current Workflow:** User views `ProductCard` grid on `/products`, clicks through to `/products/[slug]`, views gallery/tabs/package options (`ProductDetailInteractive.tsx`), and clicks Book/Order. No comparison tool exists.
- **Proposed Workflow:** User can toggle **"Compare"** on up to 3–4 products from `/products`, open a side-by-side comparison drawer (Certification, Fitting Required, Subscription, Warranty, Battery/IP, Price), and launch the configurator directly.

### 2.3 Guided 6-Step Customer Booking Journey (Proposed)

```mermaid
flowchart LR
    S1["Step 1: Vehicle & Product"] --> S2["Step 2: Existing Package"]
    S2 --> S3{"Install Required?"}
    S3 -- "Yes (Fitted)" --> S3A["Step 3A: Postcode, Date & Engineer Slot"]
    S3 -- "No (Self-Install)" --> S3B["Step 3B: Delivery Address & Courier"]
    S3A --> S4["Step 4: Customer Details"]
    S3B --> S4
    S4 --> S5["Step 5: Review, Quote or Payment"]
    S5 --> S6["Step 6: Confirmation & /track"]
```

- **Current Workflow (Self-Install & Fitted):** Both use `QuoteOrderModal.tsx` single-page form. Self-install returns `['Next-Day Courier Dispatch']` from `/api/availability`; fitted returns open time slots (`09:00`, `11:30`, `14:00`, `16:30`), then `POST /api/bookings` reserves stock, creates customer + quotation + booking + order (+ installation job if `installRequired`), and logs an email.
- **Proposed Workflow:**
  - **Self-Install Purchase:** Step 3B skips fitting slot selection and collects UK delivery address for Next-Day Courier Dispatch; does not create an `installations` record.
  - **Professionally Fitted Booking:** Step 3A validates postcode coverage and queries `GET /api/availability`; `POST /api/bookings` atomically reserves stock and validates slot capacity (`409 Conflict` if taken).
  - **Out-of-Stock Enquiry:** When `isBookable === false`, modal switches cleanly to `ENQUIRY` mode (`POST /api/enquiries` with `isOutOfStockRequest: true`), generating a `READY` quote and `inbox_threads` entry without reserving stock.

### 2.4 Quotation, Customer Acceptance, Payment & Invoice

```mermaid
sequenceDiagram
    participant C as Customer (/quote/[id])
    participant API as Hono API (apps/api)
    participant SP as Payment Provider (Proposed: Stripe)
    participant DB as Cloudflare D1

    C->>API: GET /api/quotes/{id} (with verification token)
    API->>DB: Fetch quotation + linked invoice
    C->>API: Initiate Checkout
    API->>SP: Create Checkout Session (server-side total)
    SP-->>C: Hosted Payment Page
    SP->>API: Signed Webhook (payment_intent.succeeded)
    API->>DB: Verify signature -> Mark Quote & Order PAID -> Issue Idempotent Invoice
```

- **Current Workflow:** Staff accept enquiries (`PATCH /api/enquiries/{id}/accept`) and send replies (`POST /api/quotations/{id}/accept-reply`) updating `inbox_threads`. Customer opens `/quote/[id]` and clicks Confirm Payment (`POST /api/payments/confirm`), which immediately marks quote/order `PAID` and inserts an invoice viewable at `/invoice/[id]`.
- **Proposed Workflow:** Server computes all quote totals from DB product/package rules; `/quote/[id]` initiates verified Stripe Checkout (or staff-only manual bank transfer confirmation); `POST /api/payments/confirm` is gated by webhook signature / admin auth and enforces idempotent invoice creation.

### 2.5 Engineer Allocation, Installation & Completion
- **Current Workflow:** Office/Admin views `orders` tab in `apps/admin`, allocates an installer and slot (`PATCH /api/installations/{id}/allocate` -> `ASSIGNED`), updates status (`PATCH /api/installations/{id}`), and clicks Finish (`PATCH /api/installations/{id}/finish`), which sets `COMPLETE`, updates booking `COMPLETED`, inserts a `PAID` invoice (even if unpaid!), and logs a post-install feedback email.
- **Proposed Workflow:**
  1. `installations` linked to `bookings` via `booking_id` (not `customer_name`).
  2. Office/Admin assigns engineer via Installation Calendar (`allocate`).
  3. Engineer (`INSTALLER_OWN`) uses mobile-first **Installer Workspace** to view assigned jobs, complete pre/post-fit checklist (and optional photo/signature if approved), and mark `COMPLETE`.
  4. On finish, invoice is created as `ISSUED` (unless quote is already `PAID`), and real transactional email is dispatched with `/invoice/[id]` and `/feedback/[id]` links.

### 2.6 Customer Booking Tracking & Feedback
- **Current Workflow:** Customer enters Booking ID on `/track` (`GET /api/bookings/{id}`), sees 4-step bar (`Booked -> Assigned -> Installed -> Paid`), and links to `/quote/[id]`, `/invoice/[id]`, `/feedback/[id]`. On `/feedback/[id]`, `POST /api/feedback` redirects `rating >= 4` to Google/Instagram/Facebook and `rating < 4` to manager callback text.
- **Proposed Workflow:** `/track` requires Booking ID + Email/Postcode (or signed link token) to protect PII; `/feedback/[id]` removes rating-based review gating while still flagging low ratings for proactive manager follow-up.

### 2.7 CRM Enquiry, Inventory, Fleet & Staff Auth Workflows
- **CRM Enquiry Management:** Current `quotations` + `crm` tabs in `apps/admin` manage enquiries, follow-ups (`PATCH /api/follow-ups/{id}`), and omnichannel inbox threads. Proposed: deduplicate customers by email/phone, link by `customer_id`, add Customer 360 drawer.
- **Inventory Management:** Current `inventory` tab supports CRUD + `toggle-stock` with instant single-click delete. Proposed: mandatory delete confirmation modal + "Archive to Draft" option.
- **Fleet Monitoring:** Current `FleetLiveMap.tsx` polls `GET /api/fleet/telemetry`. Proposed: `mode=demo` public on `/fleet-tracking`, `mode=live` strictly authenticated in `apps/admin`, `POST /api/telemetry/ingest` authenticated via device key/HMAC, plus optional geofencing & route replay.
- **Staff Authentication & Permissions:** Current `POST /api/auth/login` checks plaintext password and issues HMAC token with no role enforcement. Proposed: hashed passwords, mandatory `AUTH_SECRET`, and strict RBAC per role (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`).
