# VELTRACKERS — Product Detail & Gallery Implementation (VEL.07C)

**Document ID:** VEL-DOC-30  
**Phase:** VEL.07C — Premium Product Detail Experience  

---

## 1. Key Changes (`apps/web/src/app/products/[slug]/page.tsx` & `apps/web/src/components/ProductDetailInteractive.tsx`)

- **Removed Fabricated Ratings (`DEF-U14`):** Removed `aggregateRating` (`4.9` / `48` reviews) from JSON-LD in `products/[slug]/page.tsx` and removed `4.9 (48 reviews)` from `ProductDetailInteractive.tsx`.
- **Interactive Gallery & Lightbox:** Sticky main image with click/button zoom, thumbnail switcher (`aria-current`), image error fallback, and full-screen lightbox modal (`role="dialog"`, `aria-modal="true"`, `Escape` close, Left/Right keyboard arrows, focus restoration).
- **Package Configuration & Pricing Transparency:** Accessible package buttons (`aria-pressed`), separated one-time hardware/fitting price and recurring/subscription note, server-side pricing validation notice (`VEL.05E`), and preserved `QuoteOrderModal` for Self-Install, Fitted, and Out-of-Stock enquiries.
- **Accessible Tabs & Mobile Sticky Action:** `role="tablist"` / `role="tab"` / `role="tabpanel"` for Technical Specifications (`"Not specified"` for missing fields), What's in the Box, Installation & Certification, and FAQs, plus a mobile sticky bottom price & CTA bar (`lg:hidden`).
