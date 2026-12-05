# VELTRACKERS — Product API Security (VEL.05E)

**Document ID:** VEL-DOC-31  
**Phase:** VEL.05E — Product API Security & Pricing Integrity  

---

## 1. Public Product Allowlist (`DEF-H02`)
- `mapProductRow(row, includeInternalCost)` in `apps/api/src/worker.ts` omits `costPrice` unless `authenticateStaffFromDb` confirms `products:read_drafts` / `products:edit` (`OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`).
- Public callers and `INSTALLER_OWN` never receive `costPrice`.

## 2. Draft Product Isolation (`DEF-H03`)
- `GET /api/products`, `GET /api/products/{slug}`, and `GET /api/availability` enforce `status = 'ACTIVE'` for public and non-admin callers, returning `404` for `DRAFT` products.
