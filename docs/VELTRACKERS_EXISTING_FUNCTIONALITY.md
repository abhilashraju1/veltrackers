# VELTRACKERS — Existing Functionality Preservation Matrix

**Document ID:** VEL-DOC-02  
**Phase:** VEL.02 — Master Requirements, Defect Register & Preservation Matrix  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (`master`)  

---

## 1. Preservation Guarantee

Every business capability currently implemented across `apps/web`, `apps/admin`, and `apps/api` **must remain available** after the redesign. No working functionality may be removed for visual simplicity.

---

## 2. Complete Functionality Preservation Matrix

### 2.1 Public Storefront (`apps/web`)

| Module | Existing Functionality | Route / Page | API Endpoint | Source Files | Current Status | Proposed Enhancement | Regression Risks | Required Verification Tests |
|---|---|---|---|---|---|---|---|---|
| **Homepage** | Hero, UK reg + postcode bar, live fleet preview card, featured self-install & fitted products, certificates | `/` | `GET /api/products`, `GET /api/certificates` | `apps/web/src/app/page.tsx` | Working (reg bar routes to `/products?install=with&q=...`) | Cinematic automotive hero, working Vehicle Protection Finder, genuine telemetry preview | Broken links to `/products` or `/fleet-tracking` | Render test across 360px–1920px; verify product counts & featured cards |
| **Navigation & Mega-Menu** | Sticky header, brand/make mega-menu, Immobilisers/Fleet/Vehicle/Support dropdowns, quick search, mobile menu | Global (`LayoutShell`) | `GET /api/products` | `apps/web/src/components/Navbar.tsx`, `LayoutShell.tsx` | Working | Keyboard-accessible ARIA mega-menu, live search suggestions, mobile drawer | Lost category/brand links; mobile menu unreachable | Keyboard Tab/Escape test; verify all nav links resolve 200 |
| **Product Catalogue** | Filter by install (`with`/`without`), brand, category, cert, inStock, make, search `q` synced with URL | `/products` | `GET /api/products` | `apps/web/src/app/products/page.tsx`, `ProductCard.tsx` | Working (138 active products) | Sorting, mobile filter drawer, comparison tray, skeleton states | URL query params breaking; missing products | Filter/search parity test across all 138 products |
| **Product Detail & Configurator** | Multi-image gallery, package selector, Klarna 3-split display, specs/box/install/FAQ tabs, Buy/Book modal trigger | `/products/[slug]` | `GET /api/products/{slug}` | `apps/web/src/app/products/[slug]/page.tsx`, `ProductDetailInteractive.tsx`, `ProductDetailFallback.tsx` | Working (package price not synced to `/api/bookings`) | Image zoom/lightbox, server-validated package pricing, remove hardcoded review count | Package price mismatch; broken gallery images | Verify slug resolution, package selection, and modal handoff |
| **Vehicle Category Pages** | Tailored security landing pages for Cars, Vans, Motorhomes, Plant & Machinery | `/vehicles/[type]` | `GET /api/products` | `apps/web/src/app/vehicles/[type]/page.tsx` | Working | Threat-specific automotive storytelling & compatibility callouts | 404 on valid vehicle types | Verify all 4 `/vehicles/*` routes render matching products |
| **Booking & Enquiry Modal** | Availability check by date, slot selection, Book Now (`POST /api/bookings`) or Request Quote (`POST /api/enquiries`) | Modal (global) | `GET /api/availability`, `POST /api/bookings`, `POST /api/enquiries` | `apps/web/src/components/QuoteOrderModal.tsx` | Working (lacks focus trap & backend slot conflict check) | Guided 6-step wizard, focus trap, Escape close, self-install vs fitted split | Stock not reserved; out-of-stock flow broken | Test in-stock booking, out-of-stock enquiry, and slot conflict handling |
| **Customer Booking Tracker** | Lookup booking by ID, 4-step progress bar, view slot, engineer, quote, invoice, feedback link | `/track` | `GET /api/bookings/{id}` | `apps/web/src/app/track/page.tsx` | Working (public ID lookup without verification) | Secondary verification (email/postcode), richer timeline, `booking_id` FK | Legitimate customers locked out if UX unclear | Lookup with valid ID + verification; invalid ID error state |
| **Quotation & Checkout** | View quote breakdown (subtotal, VAT, total), choose payment method, confirm payment, get invoice link | `/quote/[id]` | `GET /api/quotes/{id}`, `POST /api/payments/confirm` | `apps/web/src/app/quote/[id]/page.tsx` | Working (unverified payment endpoint) | Stripe Checkout integration + verified webhook; accessible receipt | Broken payment flow for existing quotes | Test quote display, payment initiation, and idempotent invoice link |
| **VAT Invoice** | View printable UK VAT invoice (net, VAT, total, vehicle reg, booking/quote ref) | `/invoice/[id]` | `GET /api/invoices/{id}` | `apps/web/src/app/invoice/[id]/page.tsx` | Working | Branded print/PDF layout, accurate `ISSUED` vs `PAID` badge | Print CSS clipping; missing invoice fields | Verify invoice totals, print layout, and access control |
| **Customer Feedback** | Submit 1–5 star rating, comment, social channel; redirect to Google/Instagram/Facebook | `/feedback/[id]` | `POST /api/feedback` | `apps/web/src/app/feedback/[id]/page.tsx` | Working (gates <4 star reviews) | Transparent non-gated review UX + support escalation option | Feedback submission failing | Submit 1–5 ratings and verify DB persistence |
| **Public Fleet Demo** | Interactive 10-truck Leaflet map + subscription plans (`£8.99`, `£12.99`, `£14.99`) | `/fleet-tracking` | `GET /api/fleet/telemetry?mode=demo` | `apps/web/src/app/fleet-tracking/page.tsx`, `FleetLiveMap.tsx`, `LeafletMapCanvas.tsx` | Working | Offline/connection states, clearer demo badge, block `mode=live` publicly | Map failing to load tiles or crashing on SSR | Verify Leaflet dynamic import, 10 demo trucks, and `mode=live` rejection |
| **Trust & Info Pages** | About (Bradford BD9), Certifications (GlobalMetrics/Thatcham), Contact (enquiry form) | `/about`, `/certifications`, `/contact` | `GET /api/certificates`, `POST /api/enquiries` | `apps/web/src/app/about/page.tsx`, `certifications/page.tsx`, `contact/page.tsx` | Working | Premium brand storytelling, accessible contact form | Broken contact form or missing certs | Verify form submission and certificate rendering |
| **CRM Redirect Guard** | Returns 404 on `/crm` in public web app | `/crm` | — | `apps/web/src/app/crm/page.tsx` | Working | Retain 404 isolation | Accidental admin exposure on public domain | Verify `/crm` returns 404 on `apps/web` |

---

### 2.2 Admin & CRM Portal (`apps/admin`)

| Module | Existing Functionality | Route / Tab | API Endpoint | Source Files | Current Status | Proposed Enhancement | Regression Risks | Required Verification Tests |
|---|---|---|---|---|---|---|---|---|
| **Staff Authentication** | Email + password login, HMAC token stored in `sessionStorage` (`vlt_token`), logout | `/` (Login gate) | `POST /api/auth/login` | `apps/admin/src/app/page.tsx`, `apps/admin/src/lib/api.ts` | Working (plaintext password check, no RBAC) | Hashed passwords, RBAC-aware UI, session expiry handling | Staff locked out during password migration | Login test for all 4 roles (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`) |
| **Quotations & Omnichannel Inbox** | Filter by channel, inspect quote & inbox thread, accept lead, send custom/default reply | `quotations` tab | `GET /api/crm/overview`, `PATCH /api/enquiries/{id}/accept`, `POST /api/quotations/{id}/accept-reply` | `apps/admin/src/app/page.tsx` | Working | Modular workspace component, split-pane responsive layout, reply templates | Replies not appended to `inbox_threads` | Accept enquiry, send quote reply, verify thread update |
| **CRM & Follow-Ups** | Customer directory, enquiries with lead score, follow-up tasks (`DONE` status) | `crm` tab | `GET /api/crm/overview`, `PATCH /api/follow-ups/{id}` | `apps/admin/src/app/page.tsx` | Working | Customer 360 drawer, `customer_id` linking, pipeline view | Duplicate customer records | Update follow-up status; verify customer/vehicle display |
| **Orders, Installations, Invoices, Feedback & Emails** | View orders, allocate installer/slot, update job status, finish installation (issue invoice + email log), view feedback & email logs | `orders` tab | `PATCH /api/installations/{id}/allocate`, `PATCH /api/installations/{id}`, `PATCH /api/installations/{id}/finish` | `apps/admin/src/app/page.tsx` | Working (`customer_name` join bug, `PAID` invoice bug) | Installation calendar, `booking_id` linking, mobile Installer Workspace | Orphaned invoices or wrong invoice status | Allocate engineer, complete job, verify invoice status & email log |
| **Inventory Console** | Search, filter (`ALL`/`ACTIVE`/`DRAFT`/`LOW_STOCK`/`OUT_OF_STOCK`), paginate, create/edit product modal, toggle stock, delete product | `inventory` tab | `GET /api/products?includeDraft=true`, `POST /api/products`, `PUT /api/products/{id}`, `PATCH /api/products/{id}/toggle-stock`, `DELETE /api/products/{id}` | `apps/admin/src/app/page.tsx` | Working (no delete confirmation) | Delete confirmation modal, archive-to-DRAFT, image preview | Accidental product deletion; broken `DRAFT` toggle | Create, edit, toggle stock, and confirmed-delete on test item |
| **Live Fleet Monitor** | Live 10-truck map with unit code, reg, driver, IMEI, speed, fuel, trail | `fleet` tab | `GET /api/fleet/telemetry?mode=live` | `apps/admin/src/app/page.tsx`, `FleetLiveMap.tsx` | Working | Require admin auth on `mode=live`, stale-ping alerts, optional route replay | Live map blank after auth gating | Verify authenticated admin sees live trucks; unauthenticated gets 401 |

---

### 2.3 Backend API & Database (`apps/api`)

| Module | Existing Functionality | Endpoint | Source Files | Current Status | Proposed Enhancement | Regression Risks | Required Verification Tests |
|---|---|---|---|---|---|---|---|
| **Health & OpenAPI Docs** | Health check, OpenAPI 3.1 JSON, Scalar API Reference | `GET /api/health`, `GET /openapi.json`, `GET /docs` | `apps/api/src/worker.ts` | Working | Restrict `/docs` in prod if required by owner | Health check failing during deploy | `GET /api/health` returns 200 `{ status: "ok" }` |
| **Telemetry Ingestion** | Ingest 4G GPS ping by `imei`, update `trucks` & append `truck_locations` | `POST /api/telemetry/ingest` | `apps/api/src/worker.ts:1051-1099` | Working (unauthenticated) | Device API key / HMAC authentication | Legitimate trackers rejected if key misconfigured | Reject unauthenticated ping (401); accept valid key (200) |
