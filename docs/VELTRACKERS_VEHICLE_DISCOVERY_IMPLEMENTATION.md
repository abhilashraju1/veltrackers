# VELTRACKERS — Vehicle Category Discovery Implementation (VEL.07B)

**Document ID:** VEL-DOC-29  
**Phase:** VEL.07B — Premium Vehicle Category Experience  

---

## 1. Key Changes (`apps/web/src/app/vehicles/[type]/page.tsx`)

- **Supported Categories Only:** Preserves the 4 real categories (`cars`, `vans`, `motorhomes`, `plant-machinery`) with graceful default notice for unknown `:type` slugs.
- **White-First Automotive Header:** Breadcrumbs, VEL.06 studio imagery (`hero-luxury-suv-white.jpg` / `commercial-fleet-white.jpg`), category introduction, and honest notice distinguishing general category matching from make/model compatibility (`DEC-04` DVLA lookup remains pending).
- **Filtering & States:** `All Options` / `Professionally Fitted` / `Self-Install` toggle tabs, `ProductSkeletonGrid`, `ErrorRecoveryBanner`, empty-state reset, related category cards, and preserved `VehicleProtectionFinder` + `QuoteOrderModal`.
