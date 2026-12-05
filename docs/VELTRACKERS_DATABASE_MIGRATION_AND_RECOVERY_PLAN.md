# VELTRACKERS Database Migration & Recovery Plan (VEL.15)

**Date:** 2026-12-04  
**Scope:** Safe transition from current preserved local D1 (`veltrackers-db`) & remote Cloudflare D1 to production-ready schema (`DEC-15`) without risking the 138 existing products or 661 product images.

## 1. Preserved Business Baseline (Verified Untouched)

- **Catalogue Counts:** `138` total (`138` `ACTIVE`, `0` `DRAFT`), `1637` `qty_on_hand`, `3` `reserved_qty`.
- **Product Image Files (`apps/web/public/images/products/`):** `661` files (`manifestHash: 6e3b04086a6c0c12f43703f5084d1256979940c2d02d74509168ceb722557ff9`).
- **Catalogue Checksums:** Full, Identity, Price, Stock, and Image URL SHA-256 hashes matched 100% against `VELTRACKERS_PRODUCT_PRESERVATION.md`.

## 2. Pre-Migration Backup Procedure

1. Export remote D1 snapshot before any schema change:
   `npx wrangler d1 export veltrackers-db --remote --output ./backups/veltrackers-db-pre-migration-$(Get-Date -Format yyyyMMdd-HHmmss).sql`
2. Snapshot local `.wrangler/state` directory (`Copy-Item -Recurse apps/api/.wrangler/state ./backups/wrangler-state-backup`).
3. Verify exported SQL contains `138` product rows and expected stock totals before proceeding.

## 3. Migration Execution Sequence (Requires `DEC-15` Owner Approval)

1. Apply pending SQL migrations in `apps/api/migrations/` (additive columns/tables only — no `DROP TABLE` or `TRUNCATE` on `products`).
2. Run staff password PBKDF2 migration (`DEF-H10`) for all production staff accounts in `users`, replacing any legacy plaintext credentials with freshly generated PBKDF2-SHA256 hashes (`100000` iterations).
3. Verify `138` products (`1637` qty on hand, `3` reserved) and all 5 catalogue SHA-256 hashes immediately post-migration.

## 4. Recovery / Rollback Procedure

- If checksums diverge or migration fails: stop deployment immediately and restore from the pre-migration `wrangler d1 export` SQL file into a fresh/restored D1 target, then re-verify the 5 SHA-256 checksums.
