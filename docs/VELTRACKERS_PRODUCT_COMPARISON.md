# VELTRACKERS — Isolated Product Comparison Preview (VEL.07D)

**Document ID:** VEL-DOC-31  
**Phase:** VEL.07D — Interactive Product Comparison  

---

## 1. `DEC-09` Governance Status

`DEC-09` remains **pending owner approval** for general activation. Comparison is implemented as an **isolated, disabled-by-default preview** (`comparePreviewEnabled = false` by default, opt-in via `"Compare Preview"` toolbar button or `?comparePreview=1`) with **zero** database persistence.

## 2. Implemented Capabilities (`apps/web/src/components/ProductComparisonPreview.tsx`)

- Select up to `3` public active products in React state (`ComparisonTray` at bottom with individual remove, Clear, and `Compare Selected (N)`).
- Accessible `ComparisonModal` (`role="dialog"`, `aria-modal="true"`, `Escape` close) comparing Brand, Category, Price (inc VAT), Installation, Certification, Subscription Plan, Warranty, Availability, Power/Battery, IP Rating, Network, Dimensions, and Compatible Makes.
- Displays `"Not specified"` for unavailable fields, highlights differing specification rows (`Differs` badge), and never exposes `costPrice`, `DRAFT` products, or fabricated ratings.
