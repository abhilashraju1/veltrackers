# VELTRACKERS — Enquiries & Quotation Management (VEL.10C)

- **Component:** `apps/admin/src/components/modules/EnquiriesQuotationsModule.tsx`
- **Enquiries (`EnquiriesModule`):** Searchable, status-filtered (`ALL`, `NEW`, `ACCEPTED`, `OUT_OF_STOCK`), paginated table with `DetailDrawer` and `Accept Lead` (`PATCH /api/enquiries/{id}/accept`) guarded by `ConfirmDialog` and busy state.
- **Quotations (`QuotationsModule`):** Searchable, status-filtered (`ALL`, `READY`, `SENT`, `PAID`), paginated table with `DetailDrawer` showing authoritative subtotal/VAT/total, inbox thread messages, and `Accept & Record Reply` (`POST /api/quotations/{id}/accept-reply`) with explicit `LOGGED_ONLY` notice.
