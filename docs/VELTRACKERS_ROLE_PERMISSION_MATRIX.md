# VELTRACKERS — Staff Role & Permission Matrix (VEL.05C)

**Document ID:** VEL-DOC-25  
**Phase:** VEL.05C — Role-Based Access Control, Customer Privacy & Authorization  
**Implementation:** `apps/api/src/authz.ts` & `apps/api/src/worker.ts`  

---

## 1. Confirmed vs. Proposed Role Permission Matrix

| Capability | `OWNER_ADMIN` | `PLATFORM_ADMIN` | `OFFICE_ADMIN` | `INSTALLER_OWN` | Classification |
|---|---|---|---|---|---|
| **Admin Overview & CRM Read** (`crm:read`) | Allow | Allow | Allow | **Deny (403)** *(scoped jobs only)* | Confirmed (`apps/api/src/authz.ts`) |
| **CRM Write: Enquiries, Quotes, Follow-Ups** (`crm:write`) | Allow | Allow | Allow | **Deny (403)** | Confirmed |
| **View Draft Products** (`products:read_drafts`) | Allow | Allow | Allow | **Deny (403)** | Confirmed |
| **Create / Edit Products & Pricing** (`products:create`, `products:edit`) | Allow | Allow | Allow | **Deny (403)** | Confirmed |
| **Toggle Stock** (`products:stock_toggle`) | Allow | Allow | Allow | **Deny (403)** | Confirmed |
| **Delete Products** (`products:delete`) | Allow | Allow | **Deny (403)** *(restrictive)* | **Deny (403)** | Proposed least-privilege (Owner approval for `OFFICE_ADMIN`) |
| **View All Installations** (`installations:read_all`) | Allow | Allow | Allow | **Deny** *(own assigned only)* | Confirmed |
| **Allocate Engineers** (`installations:allocate`) | Allow | Allow | Allow | **Deny (403)** | Confirmed |
| **Update / Finish Assigned Job** (`installations:update_status`, `installations:finish`) | Allow | Allow | Allow | **Own Assigned Only (`job.installer === staff.name`)** | Confirmed (Schema FK `installer_id` pending `DEC-15`) |
| **Fleet Live Mode (`mode=live`)** | Allow | Allow | Allow | **Deny (403)** | Confirmed (`fleet:read_live` in VEL.05D) |
| **Payment Confirmation** | Pending VEL.05E | Pending VEL.05E | Pending VEL.05E | Pending VEL.05E | Scheduled VEL.05E (`DEF-C06`) |

---

## 2. Installer Ownership & Schema Dependency (`DEC-15`)

- `installations.installer` currently stores a display name string (`TEXT`) rather than an immutable `installer_id` foreign key.
- `canAccessInstallation()` enforces exact match `job.installer === staff.name` against the DB `users.name` row (never guessing from customer names or trusting token/client roles).
- **Pending Dependency:** Adding `installer_id` FK in `0005` migration (`DEC-15`) is required before production release so name changes cannot break job ownership.
