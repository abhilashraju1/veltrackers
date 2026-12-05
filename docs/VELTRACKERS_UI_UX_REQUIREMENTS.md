# VELTRACKERS — Premium UI/UX Requirements

**Document ID:** VEL-DOC-06  
**Phase:** VEL.02 — Master Requirements, Defect Register & Preservation Matrix  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (`master`)  

---

## 1. Visual Identity & Design System Direction (Proposed)

Veltrackers must project the authority of a **premium UK automotive security & fleet telematics brand**—avoiding generic Tailwind templates, excessive gradients, or repetitive card grids.

### 1.1 Proposed Colour Palette (Subject to Owner Approval — `DEC-02`)
| Token | Hex | Usage |
|---|---|---|
| **Midnight Navy** | `#0B1220` | Primary dark automotive sections, hero accents, admin dark sidebar, high-contrast headers |
| **Graphite** | `#1E293B` | Secondary dark surfaces, telemetry panels, elevated dark cards |
| **Electric Blue** | `#2563EB` | Primary CTAs, active states, interactive focus rings, key brand accents |
| **Emerald** | `#10B981` | Live online status, Thatcham/TASSA verified badges, completed workflow steps |
| **Pearl White** | `#F8FAFC` | Primary light storefront canvas, clean product presentation surfaces |

### 1.2 Typography, Icons, Spacing & Themes
- **Typography:** Clean geometric/grotesque sans-serif (`Plus Jakarta Sans` or `Inter`) paired with `JetBrains Mono` for UK registrations, SKUs, IMEIs, booking IDs, and telemetry readouts. Clear scale (`48px`–`56px` hero display, `16px` body, `1.5` line height).
- **Icons:** Consistent `lucide-react` stroke weight (`1.75px`) with custom automotive/Thatcham vector badges.
- **Themes:** Light storefront (`#F8FAFC` canvas) with high-contrast Midnight Navy (`#0B1220`) automotive hero and live fleet sections; optional dark mode toggle for `apps/admin` and fleet consoles (`DEC-03`).
- **Motion:** Subtle, purposeful micro-interactions (`150ms–250ms` cubic-bezier) respecting `prefers-reduced-motion: reduce`.

### 1.3 Accessibility & States (WCAG 2.2 AA)
- **Labels & Errors:** Every input has a visible `<label>` (or `sr-only` where layout dictates) and `aria-describedby` validation message.
- **Modals & Menus:** `role="dialog"`, `aria-modal="true"`, focus trap, `Escape` key close, and focus restoration.
- **States:** Dedicated **Loading Skeletons** (matching card/table geometry), **Empty States** (clear recovery CTA), and **Error States** (inline retry button, never silent `.catch(() => {})`).

---

## 2. Screen-by-Screen Requirements

### 2.1 Public Website (`apps/web`)
| Screen / Component | Key Design & Functional Requirements |
|---|---|
| **Homepage (`/`)** | Cinematic automotive hero (Midnight Navy `#0B1220`), interactive **Vehicle Protection Finder** (UK reg + postcode with clear labels), visual category cards (Cars/4x4, Vans, Motorhomes, Plant, Fleet), featured existing Self-Install & Fitted products, interactive fleet demo teaser, and GlobalMetrics/Thatcham trust bar. |
| **Header & Mega-Menu** | Sticky header, keyboard-accessible mega-menu (`Escape`, `aria-expanded`), live search suggestions dropdown, clear Self-Install vs Fitted entry points, and mobile-first slide-over drawer. |
| **Product Catalogue (`/products`)** | Clean filter sidebar (desktop) + filter drawer (mobile), sort control (Price, Featured), active filter chips, comparison selection tray, refined `ProductCard` with certification/fitting/stock badges, and skeleton loading. |
| **Product Detail (`/products/[slug]`)** | Apple-inspired 2-column layout: sticky multi-image gallery with zoom/lightbox; right column with SKU, certification, existing package selector (server-validated), clear installation/subscription breakdown, Klarna split, and specs/box/install/FAQ tabs. No fabricated review counts. |
| **Product Comparison** | Sticky bottom tray + responsive comparison modal/view comparing up to 3–4 products across certification, install type, subscription, warranty, battery/IP, and price. |
| **Guided Booking Modal / Flow** | 6-step accessible wizard separating Self-Install (courier delivery) from Fitted (postcode + date + slot), with clear progress indicator and error recovery. |
| **Booking Tracker (`/track`)** | Verified lookup (Booking ID + Email/Postcode), visual 4+ step timeline, engineer & slot details, and direct actions to Quote/Pay, VAT Invoice, and Feedback. |
| **Fleet Demo (`/fleet-tracking`)** | Dark telemetry console (`#0B1220` / `#1E293B`), interactive Leaflet map, vehicle list/search, status indicators (`Moving`/`Idle`/`Stopped`), speed/fuel/last-ping readouts, offline/connection state handling, and clear **"Public Demo Mode"** banner. |
| **Support & Info (`/about`, `/contact`, `/certifications`, `/vehicles/[type]`)** | Consistent automotive styling, Bradford BD9 workshop & 3-day UK mobile SLA clarity, accessible contact form, and authentic certification cards. |

### 2.2 Admin & CRM Portal (`apps/admin`)
| Screen / Workspace | Key Design & Functional Requirements |
|---|---|
| **App Shell & Navigation** | Modular sidebar shell (Linear/Stripe-inspired) with role-aware navigation, global search, API health badge, and optional dark mode. |
| **Dashboard Overview** | Genuine D1-backed KPIs (enquiries, conversion, pending follow-ups, active installations, low-stock alerts, fleet online) with zero fabricated metrics. |
| **CRM & Quotations** | Split-pane omnichannel inbox + quotation workspace, lead score badges, Customer 360 profile drawer (vehicles, history), and quick-reply templates. |
| **Orders & Installations** | Order status table/cards + visual **Installation Calendar** showing engineer allocation, SLA due dates, and slot capacity without horizontal page overflow. |
| **Inventory Console** | Searchable/filterable table (desktop) and cards (mobile), tabbed product editor (`General`, `Pricing`, `Identifiers`) with image preview, and **mandatory delete confirmation modal** + "Archive to Draft". |
| **Finance & Invoices** | Clear `ISSUED` vs `PAID` vs `OVERDUE` status badges, VAT breakdown, and print-ready invoice preview. |
| **Staff Permissions** | Role-scoped views (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, `INSTALLER_OWN`) hiding unauthorised actions. |

### 2.3 Installer Workspace (`apps/admin` — Proposed `DEC-10`)
- **Mobile-First Job List:** Assigned jobs sorted by date/slot with tap-to-call customer and postcode navigation link.
- **Job Detail & Completion:** Vehicle reg, product/SKU, fitting notes, proposed **Installation Checklist** (`DEC-11`), and optional **Photo Evidence & Digital Signature** (`DEC-12`) before marking `COMPLETE`.

### 2.4 Fleet Experience (`apps/admin` & `apps/web`)
- **Interactive Map & Vehicle Panel:** Searchable 10-truck list, click-to-focus marker, live speed, fuel %, route, IMEI, and last-ping timestamp with stale/offline indicator.
- **Strict Separation:** Public `/fleet-tracking` strictly uses `mode=demo`; authenticated `apps/admin` uses `mode=live`. Proposed geofencing, journey history replay, and alerts (`DEC-14`) marked for VEL.13.
