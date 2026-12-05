# VELTRACKERS — Master Requirements & Owner Decision Register

**Document ID:** VEL-DOC-01  
**Phase:** VEL.02 — Master Requirements, Defect Register & Preservation Matrix  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (`master`)  
**Status:** Draft for Owner Approval  

---

## 1. Purpose & Enhancement Mandate

This document defines the complete functional, non-functional, security, accessibility, performance, and deployment requirements for enhancing the **Veltrackers** 3-application platform (`apps/web`, `apps/admin`, `apps/api`) into a premium, commercially reliable automotive security and fleet telematics platform.

**Core Principles:**
- **Enhancement, Not Rebuild:** Retain the existing 3-app Cloudflare Workers + D1 + Next.js (`@opennextjs/cloudflare`) architecture.
- **Zero Data Loss:** Preserve all 138 existing products (130 original + 8 extra) and any admin-created products, SKUs, slugs, prices, images, stock balances, and business records.
- **Clear Attribution:** Every requirement explicitly distinguishes **Existing Functionality** from **Proposed Improvement / Enhancement** and **Owner Approval Requirements**.

> **VEL.05I Security & Integrity Status Note:** Backend/API remediations for `DEF-C01`–`DEF-C08`, `DEF-H01`–`DEF-H11`, and `DEF-H13` have been implemented in source code and verified against the isolated Test API (`84/84 PASS`, `0 FAIL`, `0 TODO`). Existing local D1 (`veltrackers-db`) product and business records remain untouched, and all pending Owner Decisions (`DEC-01`–`DEC-17` where unapproved, including Stripe activation `DEC-05`, email/SMS `DEC-07`, historical migration `DEC-15`, hardware keys `DEC-13`, and Git DB cleanup `DEC-17`) remain pending explicit Owner approval.

---

## 2. Functional & Technical Requirements Matrix

### 2.1 Public Website & Homepage (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `/` (`apps/web/src/app/page.tsx`) displays hero with UK registration + postcode bar, live fleet preview card, featured self-install and fitted products, and GlobalMetrics certificates. |
| **Current Limitation** | Generic Tailwind card layout; hero reg/postcode bar (`handleRegCheck`) ignores postcode and passes `regInput` as product search `q`, returning 0 products; static `10/10 UNITS ONLINE` hero card. |
| **Proposed Improvement** | Cinematic automotive hero (inspired by Porsche/Land Rover), interactive Vehicle Protection Finder, genuine live/demo telemetry separation, curated vehicle category entry points, and trust/certification strip. |
| **Business / Customer Benefit** | Immediate brand authority, higher visitor-to-quote conversion, and accurate vehicle-to-tracker matching. |
| **Dependencies** | VEL.03 Design System, VEL.04 Mockups, VEL.06 Homepage Implementation. |
| **Acceptance Criteria** | Hero renders cleanly at 360px–1920px with zero horizontal overflow; registration + postcode bar routes to compatibility/coverage check rather than raw SKU search; all existing homepage links remain functional. |
| **Owner Approval** | Proposed enhancement — pending visual & reg-lookup provider approval. |

### 2.2 Navigation & Mega-Menu (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `Navbar.tsx` (`apps/web/src/components/Navbar.tsx`) fetches `/api/products` on mount, renders brand/make mega-menu (`MEGA_BRANDS`, `MEGA_MAKES`), `SIMPLE_GROUPS` (Immobilisers, Fleet & Haulage, By Vehicle, Trust & Support), quick search, and mobile menu toggle. |
| **Current Limitation** | Hardcoded `MEGA_BRANDS` / `MEGA_MAKES` lists alongside live product fetch; no search autocomplete suggestions; mobile menu lacks focus trap and keyboard Escape handling. |
| **Proposed Improvement** | Keyboard-accessible mega-menu (`Escape`, arrow/tab navigation, ARIA `aria-expanded`), live search suggestions dropdown, clear separation between Self-Install and Professionally Fitted pathways, and mobile-first drawer. |
| **Business / Customer Benefit** | Faster product discovery on desktop and mobile; WCAG 2.2 AA navigation compliance. |
| **Dependencies** | VEL.03 Design System, VEL.06 Navigation Enhancement. |
| **Acceptance Criteria** | All existing routes (`/products`, `/vehicles/*`, `/fleet-tracking`, `/track`, `/certifications`, `/about`, `/contact`) remain reachable; keyboard-only users can open, navigate, and close all menus. |
| **Owner Approval** | Proposed enhancement — pending UI/UX approval. |

### 2.3 Vehicle Categories (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `/vehicles/[type]` (`apps/web/src/app/vehicles/[type]/page.tsx`) covers `cars`, `vans`, `motorhomes`, `plant-machinery` with tailored product recommendations. |
| **Current Limitation** | Basic layout without rich vehicle-type threat context (e.g., keyless relay theft for SUVs/4x4s, tool theft for vans, seasonal storage for motorhomes). |
| **Proposed Improvement** | Premium vehicle category landing pages with threat-to-solution mapping, Thatcham S5/S7/Ghost-II guidance, and direct filtered catalogue links. |
| **Business / Customer Benefit** | Educates buyers on insurer requirements (Thatcham S5 vs S7 vs TASSA Ghost) and increases average order value. |
| **Dependencies** | VEL.06 / VEL.07. |
| **Acceptance Criteria** | All 4 existing `/vehicles/[type]` routes work with existing products intact. |
| **Owner Approval** | Proposed enhancement — pending mockup approval. |

### 2.4 Product Catalogue (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `/products` (`apps/web/src/app/products/page.tsx`) supports URL-synced filters (`install`, `brand`, `category`, `cert`, `inStock`, `make`, `q`) via `GET /api/products` and displays `ProductCard.tsx`. |
| **Current Limitation** | No sorting (price low-high, high-low, newest/featured); no mobile filter drawer; repetitive card styling; `costPrice` is leaked in the underlying API payload. |
| **Proposed Improvement** | Refined product cards with certification badges, fitting/self-install indicators, sorting controls, mobile filter drawer, skeleton loading states, and stripped `costPrice` from public API responses. |
| **Business / Customer Benefit** | Faster browsing across 138+ products on mobile and desktop; eliminates internal margin exposure. |
| **Dependencies** | VEL.05 (strip `costPrice`), VEL.07 (Catalogue UI). |
| **Acceptance Criteria** | All 138 existing active products render with original names, SKUs, prices, and images; URL query parameters remain backward-compatible. |
| **Owner Approval** | Security fix (`costPrice`) mandatory; UI enhancements pending VEL.04/VEL.07 approval. |

### 2.5 Product Details & Configuration (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `/products/[slug]` (`ProductDetailInteractive.tsx`) provides multi-image gallery, package configurator (Standalone, S7/S5 bundle, 3-yr monitoring, 90-day roaming), Klarna 3-split calculation, specs/box/install/FAQ tabs, and opens `QuoteOrderModal`. |
| **Current Limitation** | Hardcoded `4.9 (48 reviews)` badge (`ProductDetailInteractive.tsx:137`); selected package price is ignored by `POST /api/bookings` (uses base `sell_price`) while trusted blindly by `POST /api/enquiries`; no image zoom/lightbox. |
| **Proposed Improvement** | Apple-inspired sticky gallery with zoom/lightbox, server-validated package pricing (derived from server-side package rules/DB), genuine review/rating display (no fabricated counts), and clearer subscription/fitting breakdown. |
| **Business / Customer Benefit** | Eliminates pricing discrepancies between UI selection, quote, booking, and invoice. |
| **Dependencies** | VEL.05 (server-side package pricing), VEL.07 (PDP UI). |
| **Acceptance Criteria** | Selected package price matches quote, booking, and VAT invoice totals; existing `sellPrice` and `wasPrice` remain unchanged in DB. |
| **Owner Approval** | Pricing integrity fix mandatory; package rules & UI pending approval. |

### 2.6 Product Comparison (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | None — no side-by-side product comparison exists. |
| **Current Limitation** | Customers cannot easily compare Thatcham S5, S7, Ghost Immobiliser, and self-install specs side by side. |
| **Proposed Improvement** | Interactive comparison tray (up to 3–4 products) and comparison matrix comparing certification, fitting requirement, subscription plan, warranty, battery/IP rating, and price. |
| **Business / Customer Benefit** | Reduces pre-sales support queries and helps customers self-select higher-tier security packages. |
| **Dependencies** | VEL.07. |
| **Acceptance Criteria** | Comparison works across all 138+ products without modifying product records; accessible on mobile and desktop. |
| **Owner Approval** | Proposed enhancement — pending owner approval. |

### 2.7 Vehicle Compatibility Finder (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Hero registration + postcode bar on `/` (`apps/web/src/app/page.tsx:76-103`) and `make` filter on `/products`. |
| **Current Limitation** | No real DVLA/vehicle lookup; postcode is not validated for Bradford BD9 / West Yorkshire vs UK nationwide partner coverage; reg input incorrectly triggers product text search. |
| **Proposed Improvement** | Guided Vehicle Protection Finder: UK reg format validation + optional DVLA/vehicle API lookup (if approved) or Make/Model/Year selector + UK postcode coverage check (showing 1–3 day local Bradford/West Yorkshire vs nationwide mobile SLA). |
| **Business / Customer Benefit** | Accurate product recommendations and realistic fitting expectations. |
| **Dependencies** | Owner decision on DVLA/vehicle lookup provider; VEL.08. |
| **Acceptance Criteria** | Works gracefully with or without external DVLA API; never blocks booking if user prefers manual make/model entry. |
| **Owner Approval** | Proposed enhancement — DVLA provider pending owner approval. |

### 2.8 Booking & Quotation (`apps/web` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `QuoteOrderModal.tsx` checks `GET /api/availability`, allows `BOOK` (`POST /api/bookings`) or `ENQUIRY` (`POST /api/enquiries`), creates customer, quotation, booking, installation job (if `installRequired`), order, and email log. |
| **Current Limitation** | Modal is form-heavy in a single view; `POST /api/bookings` lacks slot-conflict validation and atomic stock reservation; `POST /api/enquiries` accepts client-supplied `sellPrice`; modal lacks focus trap and `Escape` close. |
| **Proposed Improvement** | Guided 6-step booking/quotation journey (WCAG 2.2 AA compliant), atomic stock reservation, backend slot-capacity & conflict enforcement, and server-derived pricing. |
| **Business / Customer Benefit** | Prevents double-booking and overselling; reduces form abandonment. |
| **Dependencies** | VEL.05 (atomic stock & slot validation), VEL.08 (Guided Booking UX). |
| **Acceptance Criteria** | Concurrent bookings for the last unit or same slot fail cleanly with `409 Conflict` / `400`; keyboard and screen-reader accessible. |
| **Owner Approval** | Backend integrity fixes mandatory; 6-step UX pending VEL.04/VEL.08 approval. |

### 2.9 Self-Install Product Purchase (`apps/web` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Products with `installRequired = false` (e.g., Magnetic GPS, OBD, Personal GPS) return `['Next-Day Courier Dispatch']` from `/api/availability` and create a booking + order without an installation job. |
| **Current Limitation** | Booking modal still labels fields around fitting slot dates/postcodes in a way that can confuse self-install buyers; no dedicated shipping address / courier dispatch step. |
| **Proposed Improvement** | Distinct self-install checkout/order flow collecting delivery address and dispatch preference (without forcing engineer slot selection), while preserving existing `/api/bookings` compatibility. |
| **Business / Customer Benefit** | Faster checkout for self-install trackers (34+ SKUs). |
| **Dependencies** | VEL.08, VEL.09. |
| **Acceptance Criteria** | Self-install purchases do not create `installations` jobs and clearly show courier dispatch details. |
| **Owner Approval** | Proposed enhancement — pending owner approval. |

### 2.10 Professional Installation Booking (`apps/web` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Products with `installRequired = true` create an `installations` record (`status: 'NEW'`, `installer: 'Unassigned'`) alongside `bookings` and `quotations`. |
| **Current Limitation** | Backend does not validate postcode/region against installer coverage or enforce per-slot / per-engineer capacity on `POST /api/bookings`. |
| **Proposed Improvement** | Dedicated professionally-fitted journey with postcode coverage feedback, fitting duration display (`fittingMinutes`), and backend slot/capacity validation. |
| **Business / Customer Benefit** | Eliminates scheduling conflicts and manual rescheduling calls. |
| **Dependencies** | VEL.05, VEL.08, VEL.12. |
| **Acceptance Criteria** | Booking respects `dailyCapacity` and prevents double-booking occupied slots. |
| **Owner Approval** | Scheduling & availability rules pending owner approval. |

### 2.11 Payments & Invoicing (`apps/web` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `/quote/[id]` allows selecting `CARD`, `BANK_TRANSFER`, or `PAYMENT_LINK` and calls `POST /api/payments/confirm`, which marks quote/order `PAID` and creates an invoice viewable at `/invoice/[id]` (with print/PDF). |
| **Current Limitation** | **Critical:** `POST /api/payments/confirm` is unauthenticated and performs no real payment gateway verification—anyone can mark any quote `PAID` via API. Repeated calls create duplicate invoices. `PATCH /api/installations/{id}/finish` also creates an invoice marked `PAID` even if unpaid. |
| **Proposed Improvement** | Integrate real payment provider (e.g., Stripe Checkout + signed webhook verification), restrict manual payment confirmation to authenticated finance/admin staff, enforce idempotent invoice creation, and issue unpaid invoices as `ISSUED` until paid. |
| **Business / Customer Benefit** | Protects revenue integrity and ensures accurate UK VAT accounting. |
| **Dependencies** | Owner approval on Stripe/payment provider; VEL.05 & VEL.09. |
| **Acceptance Criteria** | Public callers cannot mark quotes `PAID` without verified gateway webhook; duplicate invoice creation is prevented. |
| **Owner Approval** | Payment integration & webhook policy pending owner approval. |

### 2.12 Customer Order Tracking (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `/track` (`apps/web/src/app/track/page.tsx`) looks up `GET /api/bookings/{id}` and renders a 4-step progress bar (Booked, Assigned, Installed, Paid) plus links to `/quote/[id]`, `/invoice/[id]`, and `/feedback/[id]`. |
| **Current Limitation** | Predictable short IDs (`BK-12345`) expose customer name, vehicle reg, and quote/invoice links publicly without verification; `GET /api/bookings/{id}` joins `installations` by `customer_name` instead of `booking_id`. |
| **Proposed Improvement** | Require secondary verification (e.g., email/postcode match or signed access token) for `/api/bookings/{id}`, `/api/quotes/{id}`, `/api/invoices/{id}`, and link `installations` via `booking_id`. |
| **Business / Customer Benefit** | Protects customer PII (UK GDPR) while providing a richer timeline experience. |
| **Dependencies** | VEL.05 (ownership verification & FK linking), VEL.09 (Tracking UI). |
| **Acceptance Criteria** | Guessing a booking/quote/invoice ID alone does not expose customer PII. |
| **Owner Approval** | Customer verification mechanism pending owner approval. |

### 2.13 Customer Feedback (`apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `/feedback/[id]` submits 1–5 star rating, comment, and social channel (`GOOGLE`, `INSTAGRAM`, `FACEBOOK`) to `POST /api/feedback`. |
| **Current Limitation** | **Review Gating:** `POST /api/feedback` (`worker.ts:980`) only returns `directSocialRedirect` when `rating >= 4`, redirecting 1–3 star reviews to a manager contact message instead. |
| **Proposed Improvement** | Provide transparent, non-gated review submission (all customers receive the same public review option if desired, alongside internal support escalation for low ratings) to comply with UK CMA / Google review policies. |
| **Business / Customer Benefit** | Regulatory compliance and authentic customer trust. |
| **Dependencies** | VEL.05 / VEL.09. |
| **Acceptance Criteria** | No selective gating of external review links based on star rating. |
| **Owner Approval** | Proposed compliance fix — pending owner approval. |

### 2.14 Admin Dashboard (`apps/admin`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `apps/admin/src/app/page.tsx` (1,789 lines) provides login, 5 tabs (`quotations`, `crm`, `orders`, `inventory`, `fleet`), KPI cards, and quick actions. |
| **Current Limitation** | Monolithic single-file React component; plain layout; no dedicated dashboard analytics or role-aware navigation hiding. |
| **Proposed Improvement** | Modular App Shell with sidebar navigation, role-based views, genuine business KPIs, recent activity, and optional dark mode. |
| **Business / Customer Benefit** | Faster staff onboarding, maintainable codebase, and clearer operational oversight. |
| **Dependencies** | VEL.03, VEL.10. |
| **Acceptance Criteria** | All 5 existing admin workspaces and actions remain available; component split into maintainable modules. |
| **Owner Approval** | Proposed enhancement — pending VEL.04/VEL.10 approval. |

### 2.15 CRM & Customer Management (`apps/admin` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Enquiries (`GET /api/crm/overview`), lead scoring, `PATCH /api/enquiries/{id}/accept`, quotations, `POST /api/quotations/{id}/accept-reply`, omnichannel inbox threads, follow-ups (`PATCH /api/follow-ups/{id}`), and customer list. |
| **Current Limitation** | Records linked by `customer_name` string instead of `customer_id` foreign keys; `POST /api/bookings` and `POST /api/enquiries` always insert a new `customers` row even for returning emails/phones; no dedicated Customer 360 profile view. |
| **Proposed Improvement** | Customer deduplication/matching by email/phone, `customer_id` relational integrity, pipeline stage view, and Customer 360 profile drawer (vehicles, enquiries, quotes, bookings, invoices). |
| **Business / Customer Benefit** | Eliminates duplicate customer records and speeds up repeat-customer service. |
| **Dependencies** | VEL.05 (relational linking), VEL.10 (CRM UI). |
| **Acceptance Criteria** | Existing CRM data remains intact; staff can search, filter, accept, reply, and track follow-ups cleanly. |
| **Owner Approval** | Schema/FK migration & CRM UI pending owner approval. |

### 2.16 Inventory Management (`apps/admin` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Inventory Console tab in `apps/admin` with search, filter (`ALL`, `ACTIVE`, `DRAFT`, `LOW_STOCK`, `OUT_OF_STOCK`), pagination, create/edit modal (`GENERAL`, `PRICING`, `IDENT`), toggle stock (`PATCH /api/products/{id}/toggle-stock`), and delete (`DELETE /api/products/{id}`). |
| **Current Limitation** | `handleDeleteInventoryItem` (`apps/admin/src/app/page.tsx:273-274`) deletes immediately on single click with **zero confirmation dialog**; no bulk/low-stock alert workflow. |
| **Proposed Improvement** | Mandatory confirmation modal (with SKU/name verification) before product deletion, safer archive-to-DRAFT option, and improved product editor with image preview. |
| **Business / Customer Benefit** | Prevents accidental deletion of live catalogue products. |
| **Dependencies** | VEL.11. |
| **Acceptance Criteria** | Deleting a product requires explicit confirmation; existing 138+ products can be edited safely without accidental SKU/slug corruption. |
| **Owner Approval** | Proposed safeguard — pending owner approval. |

### 2.17 Installation Management (`apps/admin` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Installations table/cards in `orders` tab of `apps/admin`, `PATCH /api/installations/{id}/allocate`, `PATCH /api/installations/{id}`, and `PATCH /api/installations/{id}/finish`. |
| **Current Limitation** | `GET /api/crm/overview` queries `installers` columns (`email`, `phone`, `coverage_postcode`, `active`) that do not match `0003_inventory_booking.sql` (`areas`, `skills`); no calendar/schedule view; `finish` looks up booking by `customer_name`. |
| **Proposed Improvement** | Fix `installers` schema/API alignment, add visual installation calendar/schedule, and enforce `booking_id` linkage on finish. |
| **Business / Customer Benefit** | Accurate engineer dispatch and zero orphaned invoices. |
| **Dependencies** | VEL.05, VEL.12. |
| **Acceptance Criteria** | Engineer allocation, status updates, and job completion work end-to-end with accurate invoice status. |
| **Owner Approval** | Schema alignment & calendar UI pending owner approval. |

### 2.18 Installer Workspace (`apps/admin` — Proposed)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `INSTALLER_OWN` role exists in `users` (`hassan@veltrackers.co.uk`), but `apps/admin` renders the exact same full admin UI to all roles. |
| **Current Limitation** | No mobile-first view for field engineers; no job checklist, photo evidence, or customer signature capture. |
| **Proposed Improvement** | Role-scoped mobile-first Installer Workspace showing assigned jobs, vehicle/customer details, tap-to-navigate postcode, installation checklist, and optional photo/signature capture. |
| **Business / Customer Benefit** | Empowers field engineers on mobile and creates proof-of-installation records for insurers. |
| **Dependencies** | VEL.05 (RBAC), VEL.12 (Installer Workspace). |
| **Acceptance Criteria** | `INSTALLER_OWN` users see only their assigned jobs and cannot access admin finance/inventory deletion. |
| **Owner Approval** | Proposed enhancement (checklist, photos, signatures) — pending owner approval. |

### 2.19 Fleet Monitoring (`apps/web` & `apps/admin` & `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `FleetLiveMap.tsx` + `LeafletMapCanvas.tsx` poll `GET /api/fleet/telemetry` (demo mode on public `/fleet-tracking`, live mode in admin `fleet` tab). `POST /api/telemetry/ingest` accepts GPS pings by `imei`. |
| **Current Limitation** | **Critical:** `GET /api/fleet/telemetry?mode=live` is publicly accessible without authentication, exposing real truck registrations, drivers, IMEIs, and coordinates. `POST /api/telemetry/ingest` is unauthenticated. |
| **Proposed Improvement** | Restrict `mode=live` to authenticated admin/fleet users (`401` otherwise), authenticate hardware telemetry ingestion (device API key/HMAC), add offline/stale-ping indicators, and optionally add geofencing & journey history. |
| **Business / Customer Benefit** | Protects fleet operator privacy and prevents spoofed GPS telemetry. |
| **Dependencies** | VEL.05 (Auth), VEL.13 (Fleet UI). |
| **Acceptance Criteria** | Public `/fleet-tracking` only accesses anonymized `mode=demo`; `mode=live` requires valid auth; `/api/telemetry/ingest` rejects unauthenticated requests. |
| **Owner Approval** | Security fixes mandatory; geofencing/history pending owner approval. |

### 2.20 Reports & Analytics (`apps/admin`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Basic KPI counts in `GET /api/crm/overview` (`customers`, `enquiries`, `pendingFollowUps`, `quotationsReady`, `orders`, `activeInstallations`, `fleetTrucksOnline`). |
| **Current Limitation** | No revenue/conversion/installer-utilisation/stock-turnover reporting or date-range filtering. |
| **Proposed Improvement** | Genuine database-backed operational analytics (conversion funnel, revenue by channel, installation SLA compliance, low-stock alerts). |
| **Business / Customer Benefit** | Data-driven decisions without exporting raw tables to spreadsheets. |
| **Dependencies** | VEL.10. |
| **Acceptance Criteria** | All metrics derive strictly from real D1 records—never fabricated. |
| **Owner Approval** | Proposed enhancement — pending owner approval. |

### 2.21 Notifications (`apps/api` & `apps/admin`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | `logEmail()` (`worker.ts:152-157`) records rows in `email_logs` table on booking creation and installation completion; displayed in admin. |
| **Current Limitation** | Emails are only logged to SQLite—no actual email or SMS is dispatched to customers. |
| **Proposed Improvement** | Integrate transactional email provider (e.g., Resend / Postmark / MailChannels) and optional SMS notifications, recording delivery status (`QUEUED`, `SENT`, `FAILED`) in `email_logs`. |
| **Business / Customer Benefit** | Customers actually receive booking confirmations, payment links, and invoices. |
| **Dependencies** | Owner approval on email/SMS provider; VEL.05 / VEL.09. |
| **Acceptance Criteria** | Outbound notifications record real provider delivery status and fail gracefully without breaking booking creation. |
| **Owner Approval** | Email & SMS provider selection pending owner approval. |

### 2.22 Security (`apps/api`, `apps/admin`, `apps/web`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | HMAC-SHA256 bearer token (`signAdminToken` / `verifyAdminToken`) stored in `sessionStorage` (`vlt_token`). |
| **Current Limitation** | Plaintext passwords in `users` table; hardcoded `DEFAULT_AUTH_SECRET`; default seeded `'password'` accounts documented in `README.md` & `CLOUDFLARE_DEPLOY.md`; no RBAC; permissive `ALLOWED_ORIGINS` fallback (`['*']`); committed `.db` files in `apps/api/data/`. |
| **Proposed Improvement** | PBKDF2/scrypt password hashing, mandatory `AUTH_SECRET` in production, strict RBAC (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`), removal of committed `.db` files from Git history/tracking, strict CORS, and rate limiting. |
| **Business / Customer Benefit** | Production-grade security and UK GDPR compliance. |
| **Dependencies** | VEL.05. |
| **Acceptance Criteria** | Zero plaintext passwords, zero hardcoded secret fallbacks, all admin/fleet/payment endpoints properly authorised. |
| **Owner Approval** | Mandatory security baseline; DB remediation approach requires owner sign-off. |

### 2.23 Accessibility (`apps/web` & `apps/admin`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Semantic HTML in parts; `lucide-react` icons; responsive Tailwind grids. |
| **Current Limitation** | Placeholder-only inputs without `<label>` elements (`QuoteOrderModal`, homepage reg bar, admin login/forms); modals lack `role="dialog"`, `aria-modal`, focus trap, and `Escape` key handler; horizontal table overflow on smaller screens. |
| **Proposed Improvement** | Full WCAG 2.2 AA compliance: explicit labels, accessible focus rings, modal focus trapping, keyboard navigation, `prefers-reduced-motion` support, and contrast ratios ≥ 4.5:1. |
| **Business / Customer Benefit** | Usable by all customers including keyboard and screen-reader users; lower bounce rates. |
| **Dependencies** | VEL.03, VEL.06–VEL.14. |
| **Acceptance Criteria** | Zero critical WCAG 2.2 AA violations on public storefront and admin core workflows. |
| **Owner Approval** | Proposed standard — pending owner sign-off. |

### 2.24 Performance & SEO (`apps/web` & `apps/admin`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | Next.js 15 App Router with `@opennextjs/cloudflare`, `robots.ts`, `sitemap.ts`. |
| **Current Limitation** | Many pages are `'use client'` fetching `/api/products` on mount (e.g., `Navbar`, `HomePage`) causing layout shift and slow LCP; `<img>` tags used without Next.js optimization or explicit dimensions. |
| **Proposed Improvement** | Server-side/cached data fetching where safe, proper image sizing/lazy loading, structured JSON-LD product/local-business schema, and optimized Core Web Vitals (LCP < 2.5s, CLS < 0.1). |
| **Business / Customer Benefit** | Higher Google UK organic rankings and faster mobile conversions. |
| **Dependencies** | VEL.14. |
| **Acceptance Criteria** | Verified Lighthouse Performance & SEO ≥ 90 on public pages. |
| **Owner Approval** | Proposed enhancement — pending VEL.14 verification. |

### 2.25 Cloudflare Deployment (`apps/web`, `apps/admin`, `apps/api`)
| Aspect | Detail |
|---|---|
| **Existing Functionality** | 3-Worker setup (`veltrackers-api`, `veltrackers-web`, `veltrackers-admin`) with `wrangler.jsonc` and `@opennextjs/cloudflare`. |
| **Current Limitation** | `apps/api/wrangler.jsonc` has placeholder `database_id`; `CLOUDFLARE_DEPLOY.md` omits `apps/admin` and `0004_extra_trackers.sql` and lists default passwords. |
| **Proposed Improvement** | Accurate deployment runbook covering all 3 Workers, secrets management (`wrangler secret put AUTH_SECRET`), and safe D1 migration verification. |
| **Business / Customer Benefit** | Reliable, repeatable zero-downtime Cloudflare deployments. |
| **Dependencies** | VEL.05, VEL.15. |
| **Acceptance Criteria** | Deployment documentation matches actual 3-app architecture and all 4+ migrations. |
| **Owner Approval** | Proposed documentation & deployment checklist — pending owner approval. |

---

## 3. Owner Decision Register

Each item below requires explicit Owner classification before implementation in VEL.03–VEL.15.

| ID | Decision Topic | Classification | Status | Options / Recommendation |
|---|---|---|---|---|
| **DEC-01** | Premium visual direction (Automotive Dark/Light hybrid) | Proposed enhancement | Pending approval | Adopt Midnight Navy (`#0B1220`) + Pearl White (`#F8FAFC`) + Electric Blue (`#2563EB`) automotive aesthetic. |
| **DEC-02** | Branding & colour palette (`#0B1220`, `#1E293B`, `#2563EB`, `#10B981`, `#F8FAFC`) | Proposed enhancement | Pending approval | Approve proposed palette in VEL.03 Design System before VEL.04 mockups. |
| **DEC-03** | Light and dark themes | Proposed enhancement | Pending approval | Light storefront with dark automotive hero/fleet bands; optional dark mode toggle for `apps/admin`. |
| **DEC-04** | Vehicle registration lookup provider | Proposed enhancement | Pending approval | Option A: Manual Make/Model/Year + UK Reg format check (zero cost); Option B: DVLA VES API / commercial VRM lookup. |
| **DEC-05** | Actual payment integration | Proposed enhancement | Pending approval | Stripe Checkout + signed webhook for `POST /api/payments/confirm` (replacing unverified endpoint). |
| **DEC-06** | Customer authentication & secure booking access | Proposed enhancement | Pending approval | Secondary verification (Booking ID + Email/Postcode or signed magic link token) on `/track`, `/quote/[id]`, `/invoice/[id]`. |
| **DEC-07** | Email & SMS integration | Proposed enhancement | Pending approval | Resend / MailChannels for transactional emails (replacing DB-only `email_logs`); optional Twilio/Textlocal SMS. |
| **DEC-08** | Installation scheduling & availability rules | Existing confirmed functionality (basic) / Proposed enhancement (rules) | Pending approval | Confirm operating days, slot times (`09:00`, `11:30`, `14:00`, `16:30`), lead time (1–3 days), and postcode/engineer assignment rules. |
| **DEC-09** | Product comparison functionality | Proposed enhancement | Pending approval | Side-by-side comparison tray (up to 3–4 trackers) on `/products`. |
| **DEC-10** | Installer mobile workspace | Proposed enhancement | Pending approval | Role-scoped mobile view for `INSTALLER_OWN` users in `apps/admin`. |
| **DEC-11** | Installation checklist | Proposed enhancement | Pending approval | Pre/post-fit verification checklist (voltage test, GPS lock, stealth routing, customer demo) on job completion. |
| **DEC-12** | Photo evidence & digital signatures | Proposed enhancement | Pending approval | Optional R2/object storage for fitting photos and customer sign-off on job completion. |
| **DEC-13** | Fleet hardware authentication | Proposed enhancement | Pending approval | Require Bearer/API key or HMAC device signature on `POST /api/telemetry/ingest`. |
| **DEC-14** | Advanced fleet functionality (geofencing, journey history, alerts) | Proposed enhancement | Pending approval | Add route replay from `truck_locations`, geofence zones, and speed/idle alerts in VEL.13. |
| **DEC-15** | Database schema changes | Proposed enhancement | Pending approval | Add `booking_id` FK to `installations`, align `installers` columns, add `password_hash` / `payment_intent_id` / `access_token` columns via additive D1 migrations (`0005+`). |
| **DEC-16** | API compatibility changes | Proposed enhancement | Pending approval | Strip `costPrice` from public `/api/products`, gate `mode=live` telemetry, gate `/api/payments/confirm` via Stripe/staff auth, add `409 Conflict` on slot/stock race. |
| **DEC-17** | Database exposure remediation (`.db` files in Git) | Proposed enhancement | Pending approval | Remove `apps/api/data/*.db*` from Git tracking, add `*.db*` to `.gitignore`, and rotate any credentials/records if repository was ever public. |
