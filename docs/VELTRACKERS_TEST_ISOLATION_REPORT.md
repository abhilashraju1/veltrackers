# VELTRACKERS — Test Isolation & Repeatability Report (VEL.14E)

- **Isolation Guard:** `node tests/isolation-guard.mjs` verified `ISOLATION_GUARD_PASS` (`apps/api/.wrangler-test/state`, `http://127.0.0.1:4599/api`).
- **Repeatability Verification:** Full **18-suite** regression executed **twice** from clean `tests/fixtures/0002_synthetic_seed.sql` resets using `node --test --test-concurrency=1`:
  - Run 1: **116/116 PASS**, 0 FAIL (`exit code 0`).
  - Run 2: **116/116 PASS**, 0 FAIL (`exit code 0`, `26190.6817 ms`).
- **Limitation:** Suites share one isolated `.wrangler-test/state` D1 instance, so `--test-concurrency=1` prevents cross-suite stock races while intra-test `Promise.all` concurrency tests remain parallel.
