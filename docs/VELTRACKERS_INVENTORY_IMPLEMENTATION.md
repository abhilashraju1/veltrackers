# VELTRACKERS — Inventory Dashboard & Product Directory (VEL.11A)

- **Component:** `apps/admin/src/components/inventory/InventoryModule.tsx`
- **Features:**
  - Interactive inventory overview metrics (`Total Products`, `Stock & Reservations`, `Low Stock Alerts`, `Out of Stock / Drafts`) with click-to-filter drill-downs.
  - Product directory table with `resolveImageSrc` thumbnails, SKU, installation type, selling price, role-restricted internal cost (`isCrmRole`), `Available / On Hand / Reserved` counts, status badge, search, brand/category/type/status/availability filters, sorting, and pagination (`15` per page).
  - `DetailDrawer` previewing images, identifiers (`id`, `sku`, `slug`), pricing, subscription, warranty, certification, and quick actions.
