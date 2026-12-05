# VELTRACKERS — Homepage Implementation Summary (VEL.06)

**Document ID:** VEL-DOC-25  
**Phase:** VEL.06 — Premium White-First Homepage, Navigation & Automotive Customer Experience  

---

## 1. Modular Architecture (`apps/web`)

- [globals.css](file:///d:/Abhilash/Onine/Veltrackers/apps/web/src/app/globals.css): Semantic CSS variables, `.skip-link`, `:focus-visible`, and `prefers-reduced-motion` support.
- [tailwind.config.ts](file:///d:/Abhilash/Onine/Veltrackers/apps/web/tailwind.config.ts): `surface`, `ink`, `brand`, `display`, `sans`, `mono` extensions.
- [LayoutShell.tsx](file:///d:/Abhilash/Onine/Veltrackers/apps/web/src/components/LayoutShell.tsx): Skip-to-main-content link and `#main-content` landmark while preserving `/crm` isolation.
- [Primitives.tsx](file:///d:/Abhilash/Onine/Veltrackers/apps/web/src/components/ui/Primitives.tsx): `PrimaryButton`, `SecondaryLinkButton`, `SectionHeader`, `ProductSkeletonGrid`, `ErrorRecoveryBanner`.
- [VehicleProtectionFinder.tsx](file:///d:/Abhilash/Onine/Veltrackers/apps/web/src/components/home/VehicleProtectionFinder.tsx): Addresses `DEF-H12` with explicit `<label htmlFor>` inputs, UK registration and postcode regex validation, vehicle category selector (`cars`, `vans`, `motorhomes`, `plant-machinery`), fitting preference, and honest disclosure that automatic DVLA lookup (`DEC-04`) is pending.
- [HomepageProductCard.tsx](file:///d:/Abhilash/Onine/Veltrackers/apps/web/src/components/home/HomepageProductCard.tsx): Clean white-first product card consuming live `GET /api/products` without fabricated `4.9` star ratings or `costPrice`.
- [HomepageFaqSection.tsx](file:///d:/Abhilash/Onine/Veltrackers/apps/web/src/components/home/HomepageFaqSection.tsx): Accessible accordion (`aria-expanded`, `aria-controls`, `role="region"`).
- [page.tsx](file:///d:/Abhilash/Onine/Veltrackers/apps/web/src/app/page.tsx): 10-band white-first homepage with signature studio SUV hero, Vehicle Protection Finder, Explore by Vehicle, Security Solutions, Featured Security Hardware (skeletons, retry banner, filter tabs), Installation Journey, deferred `FleetLiveMap` (`mode="demo"`), Commercial & Fleet split band, Verified Standards & Support (`GET /api/certificates`), FAQ, and existing `QuoteOrderModal`.
