# VELTRACKERS — Quotation Experience (VEL.08D.3)

**Document ID:** VEL-DOC-36  
**Phase:** VEL.08D — Quotation Presentation  

---

## 1. Key Changes (`apps/web/src/app/quote/[id]/page.tsx`)

- **White-First Card Layout:** Replaced dark `bg-slate-900` header with `#FFFFFF` / `#F8FAFC` card surfaces, `#0B1220` headings, `#E2E8F0` borders, and responsive `grid-cols-1 sm:grid-cols-2` fields (`DEF-U05`).
- **Authorized Data & Honest Payment Status:** Preserves `?token=` customer-scoped `GET /api/quotes/{id}` authorization (`401`/`403` error recovery), displays Subtotal (ex VAT), UK VAT (20%), Total Quoted, and status badge (`BOOKED`, `QUOTED`, `PAID`).
- **Pending Payment Activation (`DEC-05`):** Removed misleading public payment confirmation button; when unpaid, clearly informs the customer that online card checkout is pending Stripe activation (`DEC-05`) and links to specialist support (`07845 991999`) and `/track`. When `PAID` or `invoiceId` exists, displays `View Invoice` (`/invoice/{id}?token=...`).
