# VELTRACKERS — Tracking-Device Authentication Plan

**Document ID:** VEL-DOC-29  
**Phase:** VEL.05D — Fleet Telemetry Security, Device Authentication & Public Demo Isolation  
**Status:** Synthetic Verification Complete; Production Hardware Provisioning Pending (`DEC-13`, `DEC-15`, `DEC-16`)  

---

## 1. Implemented Synthetic Mechanism (`apps/api/src/fleet-device-auth.ts`)

- **Header:** `X-Device-Key` (strictly separate from staff/customer `Authorization: Bearer ...` tokens).
- **Binding:** `authenticateDeviceRequest` performs constant-time comparison against `c.env.DEVICE_CREDENTIALS_JSON[imei]`.
  - Missing/unknown key or unconfigured store -> `401 Unauthorized`.
  - Key belonging to a *different* configured IMEI -> `403 Forbidden` (cross-device spoofing blocked).
  - Staff or customer Bearer tokens sent without `X-Device-Key` -> `401 Unauthorized`.

## 2. Production Hardware Considerations (Pending Owner Approval — `DEC-13`)

- **Per-Device Credentials & Rotation:** In production, store hashed device secrets in a `device_credentials` D1 table (`DEC-15`) or Cloudflare KV/Secrets to support rotation & revocation without redeploying the Worker.
- **Hardware Gateway Compatibility:** Actual 4G GPS trackers (Teltonika/Scorpion/etc.) typically push via an ingestion gateway/TCP listener; the gateway must attach `X-Device-Key` (or HMAC signature) per device IMEI. Compatibility cannot be claimed until tested with actual hardware/gateway.
