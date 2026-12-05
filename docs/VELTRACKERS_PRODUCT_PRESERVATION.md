# VELTRACKERS — Product Catalogue & Business Record Preservation Plan

**Document ID:** VEL-DOC-03  
**Phase:** VEL.02 — Master Requirements, Defect Register & Preservation Matrix  
**Baseline Commit:** `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (`master`)  

---

## 1. Mandatory Product & Data Preservation Rules

All existing products and business records are **protected assets**. Across all phases (VEL.02 through VEL.15):

1. **Never** delete, replace, rename, or modify existing seeded or admin-created products.
2. **Never** alter existing `id`, `sku`, `slug`, `name`, `brand`, `category`, `summary`, `features_json`, `specs_json`, `whats_in_box_json`, or `certification`.
3. **Never** alter existing `sell_price`, `was_price`, `cost_price`, `fitting_fee`, `fitting_minutes`, `subscription_plan`, or `warranty_months`.
4. **Never** replace or remove existing product images (`image_url`, `images_json`, or files in `apps/web/public/images/products/`).
5. **Never** import additional products or run `import-catalog.ts` / `sync-trackershop.ts` against existing databases.
6. **Never** change existing `qty_on_hand`, `reserved_qty`, or `in_stock` balances on existing products.
7. **Never** reset, reseed, overwrite, or delete existing D1 databases, or modify existing customer, booking, quotation, order, installation, invoice, feedback, staff, or fleet records.

---

## 2. Existing Product Catalogue Structure

Defined in `apps/api/migrations/0001_init.sql` (lines 9–32) and extended in `apps/api/migrations/0003_inventory_booking.sql` (lines 3–13):

- **Identifiers:** `id` (PK), `sku` (UNIQUE), `slug` (UNIQUE)
- **Classification:** `name`, `brand`, `category`, `item_type` (`GOODS` | `SERVICE` | `BUNDLE`), `status` (`ACTIVE` | `DRAFT`), `unit` (`pcs`), `install_required` (`0` | `1`), `certification`
- **Pricing & Warranty:** `cost_price`, `sell_price`, `was_price`, `fitting_fee`, `fitting_minutes`, `subscription_plan`, `warranty_months`
- **Stock & Capacity:** `in_stock`, `qty_on_hand`, `reserved_qty`, `reorder_point`, `daily_capacity`
- **Content & Media:** `summary`, `features_json`, `specs_json`, `whats_in_box_json`, `images_json`, `image_url`

---

## 3. Product Seed Migrations & Verified Local Count

| Source | Description | Count |
|---|---|---|
| `apps/api/migrations/0002_seed.sql` | Original seeded products from `VELTRACKERS.db` | **130** |
| `apps/api/migrations/0004_extra_trackers.sql` | Extra Magnetic, Personal, EV & Marine trackers | **8** |
| **Total Seeded Products** | **Migration-derived total** | **138** |

### Live Local D1 Read-Only Verification (VEL.02)

Executed read-only against local Wrangler D1 (`veltrackers-db`, no migrations or writes performed):

- **Total Products:** `138`
- **Active Products (`status = 'ACTIVE'`):** `138`
- **Draft Products (`status = 'DRAFT'`):** `0`
- **Total `qty_on_hand`:** `1,637`
- **Total `reserved_qty`:** `3`
- **Integrity Checks:** `negativeStock = 0`, `zeroOrNegPrice = 0`, `emptyImage = 0`

### Deterministic Catalogue Integrity Checksums (Local D1 Baseline)

Computed via SHA-256 over `SELECT ... FROM products ORDER BY id ASC`:

| Checksum Scope | SHA-256 Digest |
|---|---|
| **Full Catalogue** (`id, sku, slug, sell_price, was_price, fitting_fee, subscription_plan, warranty_months, in_stock, qty_on_hand, reserved_qty, status, image_url`) | `7f66ee7259af30e547ede5f203fe47414d726584106942d47e7d95910473cc35` |
| **Identifiers** (`id, sku, slug`) | `e5409fd5c68dfb2d8ec0088ffa76392230cc46573ac2cf1cc245c939ef3bf4ea` |
| **Pricing & Terms** (`id, sell_price, was_price, fitting_fee, subscription_plan, warranty_months`) | `2ca4e4e9d89e04ad9343f09d2c1d52000abefb031354c1e1d77b21c4c7d7a67b` |
| **Stock & Status** (`id, in_stock, qty_on_hand, reserved_qty, status`) | `22eebe0b6270d52c1205506376ef74777481ed9a4450c2d399c130a842dabe39` |
| **Image References** (`id, image_url`) | `1d101f3ce9a95d5567f4516f016a994a9ee1ea0f154434bdbe7578d488182e3e` |

---

## 4. Verification Blockers & Pending Remote Checks

- **Remote Cloudflare D1 Verification:** **Pending.** `apps/api/wrangler.jsonc` currently contains placeholder `database_id: "00000000-0000-0000-0000-000000000000"`, and no remote Wrangler D1 query was executed during VEL.02.
- **Admin-Created Products:** Local D1 currently has `138` products (matching the 138 seeded rows). Once connected to the production/remote D1 instance, any additional admin-created products (`prod-custom-*` or higher count) must be captured in a baseline checksum before any deployment.

---

## 5. Database Backup & Before-and-After Comparison Procedure

Before any future implementation phase that touches D1 schema (VEL.05+):

1. **Export Pre-Change Backup:** Run `npx wrangler d1 export veltrackers-db --remote --output=backup-pre-velXX.sql` (stored securely **outside** the Git repository—never commit backups).
2. **Capture Pre-Change Checksums:** Run the read-only SHA-256 verification query above and record all 5 digests.
3. **Apply Additive-Only Migrations:** Use `ALTER TABLE ... ADD COLUMN` or `CREATE TABLE IF NOT EXISTS` only; never `DROP TABLE` or `UPDATE products`.
4. **Verify Post-Change Checksums:** Re-run the SHA-256 verification query and confirm **100% byte-for-byte match** on `idsChecksum`, `pricingChecksum`, `stockChecksum`, and `imagesChecksum`.
5. **UI Presentation Rule:** All future UI enhancements (cards, galleries, comparison tables, configurators) must consume existing `products` fields and `apps/web/public/images/products/` assets read-only.
