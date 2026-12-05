# VELTRACKERS — Stock & Reservation Management (VEL.11C)

- **UI Component:** `apps/admin/src/components/inventory/StockAdjustmentDialog.tsx`
- **Backend Safeguards (`apps/api/src/worker.ts`):**
  - `PUT /api/products/{id}` rejects `qtyOnHand < reserved_qty` with `400`.
  - `PATCH /api/products/{id}/toggle-stock` rejects toggling out of stock (`qty_on_hand = 0`) while `reserved_qty > 0` with `400`.
  - Verified concurrent booking + stock adjustment requests in `VEL11-03` (`tests/inventory-product-management.test.mjs`) with zero negative available stock.
  - Note: Complete multi-statement SQLite transaction atomicity across D1 remains a documented release blocker where conditional updates are used.
