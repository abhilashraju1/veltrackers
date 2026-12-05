# VELTRACKERS — Premium White-First Catalogue Implementation (VEL.07A)

**Document ID:** VEL-DOC-28  
**Phase:** VEL.07A — Premium Product Catalogue  

---

## 1. Key Changes (`apps/web/src/app/products/page.tsx` & `apps/web/src/components/ProductCard.tsx`)

- **White-First Editorial Header:** Replaced dark `bg-slate-900` gradient banner with `#F8FAFC` / `#FFFFFF` header, breadcrumbs (`Home > All Trackers`), dynamic heading, and quick `Self-Install` / `Professionally Fitted` links.
- **Debounced Search & Sorting:** Added `250ms` debounced search input (`#catalogue-search`) and sorting (`#catalogue-sort`: Default Order, Price: Low to High, Price: High to Low, Name: A to Z, Name: Z to A) applied to the complete filtered result set and synced with URL parameters.
- **Filter Sidebar, Mobile Drawer & Active Chips:** Desktop sticky filter sidebar, accessible mobile filter drawer (`role="dialog"`, `aria-modal="true"`, `Escape` close + focus restoration), live `aria-live="polite"` result count, individual filter chip removal, and `"Clear all"` reset.
- **Reusable `ProductCard.tsx`:** White-first product cards preserving original images (`object-contain`, error fallback), `brand`, `sku`, `certification`, `sellPrice`/`wasPrice`, `inStock` status, `Details` & `Order Now`/`Book Fitting`/`Enquire` actions, and **removed** the hardcoded `4.9` rating (`DEF-U14`).
- **Loading, Empty & Error States:** Integrated `ProductSkeletonGrid`, `ErrorRecoveryBanner` with retry, and empty-state reset button.
