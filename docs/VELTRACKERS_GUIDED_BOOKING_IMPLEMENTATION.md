# VELTRACKERS — Guided Booking Implementation (VEL.08A / VEL.08D)

**Document ID:** VEL-DOC-33  
**Phase:** VEL.08 — Vehicle Selection, Guided Booking, Scheduling & Quotations  

---

## 1. Unified Architecture (`apps/web`)

- **Shared Package Helper (`apps/web/src/lib/packages.ts`):** `getProductPackages(product)` mirrors `apps/api/src/pricing.ts` (`std`, `s7`, `s5`, `3yr`, `sim90`) across both `ProductDetailInteractive.tsx` and `QuoteOrderModal.tsx`.
- **Reusable Progress & Summary (`apps/web/src/components/booking/BookingParts.tsx`):** `BookingProgressBar` (6-stage desktop indicator + compact mobile `"Step X of 6"` indicator) and `BookingSummarySidebar` (image, SKU, pathway, option, recurring note, slot/postcode, ex-VAT/VAT/total breakdown, and out-of-stock/server-price status).
- **6-Stage Guided Modal (`apps/web/src/components/QuoteOrderModal.tsx`):** Preserves the `QuoteOrderModal` export consumed by Homepage, Catalogue, Vehicle Category pages, and Product Detail pages, adding `initialVehicle` handoff from `VehicleProtectionFinder` (`/vehicles/[type]`), per-step validation, accessible error summary with focus management, `Escape` close, collapsible mobile summary, duplicate-submit protection (`submittingRef`), price-change recovery, and `409` slot-conflict recovery.
