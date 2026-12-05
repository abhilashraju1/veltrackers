# VELTRACKERS — Invoice Integrity Specification (VEL.05G)

**Document ID:** VEL-DOC-37  
**Phase:** VEL.05G — Payment & Invoice Integrity  

---

## 1. Duplicate Invoice Prevention (`DEF-H06`)
- Both `POST /api/payments/confirm` and `POST /api/payments/webhook` check `SELECT id, status FROM invoices WHERE quote_id = ? LIMIT 1` before inserting, updating existing invoices to `PAID` and returning `idempotent: true` instead of creating duplicate VAT invoices.
- **Pending Schema (`DEC-15`):** Add `UNIQUE(quote_id)` constraint in `0005` migration for database-level enforcement.

## 2. Invoice Status Correctness (`DEF-H09`)
- `PATCH /api/installations/{id}/finish` sets invoice status to `quote?.status === 'PAID' ? 'PAID' : 'ISSUED'`, preventing unpaid installations from being falsely marked `PAID`.
