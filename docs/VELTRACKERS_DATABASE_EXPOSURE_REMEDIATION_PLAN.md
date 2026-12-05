# VELTRACKERS — Database Exposure & Git Remediation Plan

**Document ID:** VEL-DOC-21  
**Phase:** VEL.05A — Isolated Testing Environment & Application Regression Foundation  
**Defect Reference:** `DEF-C09` (Tracked SQLite files under `apps/api/data/`)  

---

## 1. Verified Tracked Database Files (`git ls-files apps/api/data`)
- `apps/api/data/VELTRACKERS.db`
- `apps/api/data/veltrix.db`
- `apps/api/data/veltrix.db-shm`
- `apps/api/data/veltrix.db-wal`

*(Files were NOT opened, exported, deleted, or modified during VEL.05A.)*

## 2. Remediation Plan (Requires Separate Owner Approval)
1. **Verified Backup:** Create an encrypted offline backup of `apps/api/data/` and remote D1 outside the repository before any Git cleanup.
2. **Repository Visibility & Exposure Assessment:** Confirm whether `https://github.com/abhilashraju1/veltrackers` is private or public. If ever public, treat any credentials/records in committed `.db` files as compromised.
3. **Credential Rotation:** Rotate all staff passwords (`DEF-C03`/`DEF-C04`), `AUTH_SECRET` (`DEF-C05`), and any API keys once VEL.05B hashing is deployed.
4. **Future Exclusion Rules:** `.gitignore` updated in VEL.05A to exclude `.wrangler-test`, `tests/.auth`, `*.test.log`. Upon approval, add `apps/api/data/*.db*` / `*.db*` to `.gitignore` and run `git rm --cached apps/api/data/*.db*`.
5. **Git History Remediation (Optional / Separate Approval):** If repository was public, rewrite history using `git filter-repo` to purge `apps/api/data/*.db*` from all commits and force-push with team coordination.
