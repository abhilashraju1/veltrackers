# VELTRACKERS — Product Lifecycle, Archive & Deletion Safeguards (VEL.11D)

- **Archive-to-DRAFT:** `InventoryModule` provides a `ConfirmDialog` to switch `ACTIVE` products to `DRAFT` (or reactivate `DRAFT` -> `ACTIVE`), explaining that `DRAFT` removes the product from public discovery without deleting historical records.
- **Deletion Safeguards (`apps/api/src/worker.ts`):**
  - `DELETE /api/products/{id}` remains restricted to `OWNER_ADMIN` and `PLATFORM_ADMIN` (`OFFICE_ADMIN` and `INSTALLER_OWN` receive `403`).
  - Referenced products (`reserved_qty > 0` or `bookings` referencing `product_id`) are rejected with `409 Conflict` (`Cannot delete product with active reservations or existing bookings. Archive to DRAFT instead.`).
  - UI requires explicit `ConfirmDialog` showing product name and SKU before deletion.
