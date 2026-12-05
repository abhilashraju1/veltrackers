# VELTRACKERS — Customer Feedback & Non-Gated Review Policy (VEL.09D)

**Document ID:** VEL-DOC-41  
**Phase:** VEL.09D — Premium Customer Feedback & Support  

---

## 1. `DEF-U13` Remediation (Selective Review Gating Removed)

- **Backend (`apps/api/src/worker.ts`):** Removed `b.rating >= 4` gating on `POST /api/feedback` so all ratings (`1`–`5`) receive neutral confirmation and consistent optional `directSocialRedirect` access.
- **Frontend (`apps/web/src/app/feedback/[id]/page.tsx`):** White-first card with accessible `role="radiogroup"` star controls, explicit `<label htmlFor>` inputs, always-visible optional review platform selector regardless of rating, `X-Customer-Token` header forwarding (`resolveAndScrubCustomerToken`), validation error recovery, and honest confirmation.
- **Verified (`VEL09-02`):** Confirmed 1-star feedback receives the same neutral `directSocialRedirect` as 5-star feedback, and unauthorized/un-tokenized submissions return `401`.
