# VELTRACKERS — Production Authentication Migration Plan

**Document ID:** VEL-DOC-24  
**Phase:** VEL.05B — Authentication, Password Security & Session Protection  
**Status:** Pending Owner Approval (Not Executed on Production or Local Business DBs)  

---

## 1. Pre-Migration Requirements

Because `apps/api/src/worker.ts` now enforces PBKDF2-SHA256 verification with **no plaintext fallback**, existing staff rows in `0002_seed.sql` / live D1 (which currently store `'password'`) **will not be able to log in** until migrated to PBKDF2-SHA256 hashes and unique strong passwords.

## 2. Migration & Rollout Sequence (Requires Owner Approval)

1. **Export Verified Backup:** Run `npx wrangler d1 export veltrackers-db --remote --output=backup-pre-auth-migration.sql` (store outside Git).
2. **Provision Secret:** Run `npx wrangler secret put AUTH_SECRET` on `veltrackers-api` with a CSPRNG ≥ 32-byte secret.
3. **Generate Unique Per-Staff Passwords & PBKDF2 Hashes:** Provision unique strong passwords for `OWNER_ADMIN`, `PLATFORM_ADMIN`, `OFFICE_ADMIN`, and `INSTALLER_OWN` using `hashPassword()` (`pbkdf2_sha256$100000$...`).
4. **Apply Credential Update:** Execute targeted `UPDATE users SET password = ? WHERE id = ?` statements against D1 (preserving user `id`, `email`, `name`, `role`).
5. **Invalidate Old Sessions:** Rotating `AUTH_SECRET` automatically invalidates all previously issued HMAC-SHA256 tokens.
6. **Deploy:** Deploy `veltrackers-api` and `veltrackers-admin` together, then verify login for each staff role.
7. **Rollback Limitation:** Reverting `veltrackers-api` to pre-VEL.05B code after hashing passwords would fail login unless passwords were reset; rollback requires restoring the pre-migration backup or keeping `apps/api` pinned to `VEL.05B+`.
