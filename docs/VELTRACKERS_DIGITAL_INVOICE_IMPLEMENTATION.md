# VELTRACKERS — Digital Invoice Experience (VEL.09C)

**Document ID:** VEL-DOC-40  
**Phase:** VEL.09C — Premium Digital Invoice Experience  

---

## 1. Key Changes (`apps/web/src/app/invoice/[id]/page.tsx` & `apps/api/src/worker.ts`)

- **White-First Print-Ready VAT Invoice:** Responsive `grid-cols-1 sm:grid-cols-2` layout with company details, invoice reference, issued date, customer/vehicle info, net/VAT/total table, and `PAID` vs `ISSUED` status badge (`"Total Paid"` when `PAID`, `"Total Due"` when `ISSUED`).
- **Print / Browser Save PDF:** `window.print()` trigger with `print:hidden` on navigation, Print button, and Share Feedback actions, plus clean `print:bg-white` / `print:border-0` styling (explicitly labelled `"Print / Browser Save PDF"`).
- **Security & Cache Controls:** `GET /api/invoices/{id}` sets `Cache-Control: no-store`, preserves customer-scoped authorization (`401`/`403`), and scrubs `?token=` from the visible URL bar via `resolveAndScrubCustomerToken()`.
