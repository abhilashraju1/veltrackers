# VELTRACKERS — Pricing Integrity Specification (VEL.05E)

**Document ID:** VEL-DOC-32  
**Phase:** VEL.05E — Product API Security & Pricing Integrity  

---

## 1. Server-Side Package & Quotation Pricing (`DEF-H07`, `DEF-H08`)
- `apps/api/src/pricing.ts` (`resolveAuthoritativeProductPrice`) validates `packageId`, `quantity === 1`, and computes `subtotal`, `vat` (20% inclusive), and `total` strictly from DB `products.sell_price`.
- Cross-product packages (e.g., `sim90` on fitted items, `s5` on non-Ghost items) are rejected with `400`.
- `POST /api/bookings` and `POST /api/enquiries` ignore client-supplied `sellPrice`. General enquiries without a product ID/slug default to `total = 0` and `status = 'CUSTOM_QUOTE_PENDING'`.
