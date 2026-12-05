# VELTRACKERS — Comprehensive Product Editor (VEL.11B)

- **Component:** `apps/admin/src/components/inventory/ProductEditorModal.tsx`
- **Features:**
  - 4-section editor (`1. Basic & Specs`, `2. Images`, `3. Pricing & Packages`, `4. Stock & Status`) aligned with the existing D1 `products` schema.
  - Immutable `SKU` and `slug` preservation on edit; duplicate SKU rejection (`409 Conflict`) on `POST /api/products`.
  - Partial update preservation on `PUT /api/products/{id}` using `COALESCE` so omitted fields are never wiped.
  - Field-level validation (positive `sellPrice`, non-negative `costPrice`, `qtyOnHand >= reservedQty`), unsaved change detection with `ConfirmDialog` discard prompt, save loading state, and backend error recovery.
