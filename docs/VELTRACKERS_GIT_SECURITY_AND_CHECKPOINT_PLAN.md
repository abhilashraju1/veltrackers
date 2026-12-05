# VELTRACKERS Git Security & Checkpoint Plan (VEL.15)

**Date:** 2026-12-04  
**Current Git Baseline:** Branch `master`, HEAD `c8e2c9214043d4e0e1ff951e21f4845426d46a55` (uncommitted workspace changes preserved; no commits or pushes performed).

## 1. Tracked Sensitive / Binary Database Files (`DEF-C09 / DEC-17`)

Verified via `git ls-files apps/api/data`:
- `apps/api/data/VELTRACKERS.db` (`372,736` bytes)
- `apps/api/data/veltrix.db` (`172,032` bytes)
- `apps/api/data/veltrix.db-shm` (`32,768` bytes)
- `apps/api/data/veltrix.db-wal` (`0` bytes)

## 2. Remediation Plan (Pending Owner `DEC-17` Authorization)

1. Verify local backups of `apps/api/data/` exist outside the repository before any index change.
2. Add explicit ignore rules to `.gitignore`:
   ```gitignore
   *.db
   *.db-shm
   *.db-wal
   *.sqlite
   *.sqlite-shm
   *.sqlite-wal
   .env
   .env.*
   ```
3. Untrack the database files without deleting them from disk:
   `git rm --cached apps/api/data/VELTRACKERS.db apps/api/data/veltrix.db apps/api/data/veltrix.db-shm apps/api/data/veltrix.db-wal`
4. If the repository remote has ever been exposed or needs history scrubbing, run `git filter-repo` under explicit owner direction and rotate any credentials that may have existed in historical snapshots.
5. Stage and commit VEL.05–VEL.15 changes into clean logical commits (or a release checkpoint commit) only after owner review.
