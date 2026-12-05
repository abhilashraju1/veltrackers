# VELTRACKERS — Application Quality Audit (VEL.14A)

- **Public Application (`apps/web`):** Verified Homepage, Mega-menu, Mobile Drawer, Catalogue, Vehicle Categories, Product Details, Guided Booking, `/quote/[id]`, `/track`, `/invoice/[id]`, `/feedback/[id]`, `/fleet-tracking`, `/about`, `/contact`, `/certifications`.
- **Administration (`apps/admin`):** Verified Staff Login, AdminShell, Dashboard, Enquiries, Quotations, Customer CRM, Follow-ups, Bookings, Orders, Payments, Invoices, Notifications (`LOGGED_ONLY`), Feedback, Inventory, Product Editor, Stock Adjustment, Installations & Calendar, Mobile Installer Workspace, and Fleet Control Centre.
- **Issues Resolved in VEL.14:**
  - `apps/web/src/app/robots.ts` updated to disallow `/crm`, `/track`, `/quote/`, `/invoice/`, `/feedback/`, and prevent indexing when `NEXT_PUBLIC_SITE_URL` is unconfigured/localhost.
  - `apps/web/src/app/sitemap.ts` updated to exclude synthetic products (`test-*`, `prod-custom-*`) and `DRAFT` items, and avoid emitting localhost URLs.
  - Added `noindex, nofollow` metadata layouts for `/track`, `/quote/[id]`, `/invoice/[id]`, `/feedback/[id]`, `/crm`, and `apps/admin`.
  - Removed `http://localhost:3005` fallback from Product JSON-LD in `apps/web/src/app/products/[slug]/page.tsx`.
  - Added `prefers-reduced-motion` support to `apps/admin/src/app/globals.css`.
