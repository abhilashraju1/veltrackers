# VELTRACKERS — Customer Privacy & Data Classification (VEL.05C)

**Document ID:** VEL-DOC-26  
**Phase:** VEL.05C — Role-Based Access Control, Customer Privacy & Authorization  

---

## 1. Field Classification Across Customer Lookup Endpoints

### `GET /api/bookings/{id}`, `GET /api/quotes/{id}`, `GET /api/invoices/{id}`
| Field | Classification | Access Rule (VEL.05C) |
|---|---|---|
| `customerName`, `customer_name` | **Customer-Private PII** | Requires staff `crm:read` OR scoped `customer_access` HMAC token |
| `customer_email`, `contact_target` | **Sensitive Personal Info** | Requires staff `crm:read` OR scoped `customer_access` token |
| `vehicleReg`, `vehicle_reg` | **Customer-Private PII** | Requires staff `crm:read` OR scoped `customer_access` token |
| `subtotal`, `vat`, `total`, `quoteId`, `invoiceId` | **Customer-Private Financial** | Requires staff `crm:read` OR scoped `customer_access` token |
| `installer`, `slotDate`, `slotTime`, `slaDue` | **Customer-Private Schedule** | Requires staff `crm:read` OR scoped `customer_access` token |

## 2. Customer Access Comparison

| Approach | Security | Usability | Schema Impact | Status |
|---|---|---|---|---|
| **Stateless Scoped HMAC Token** (`signCustomerAccessToken`) | High (unforgeable, scoped to IDs, 30d TTL) | Seamless via `?token=` link | **Zero schema change** | **Implemented in VEL.05C** for new bookings/enquiries |
| **DB-Backed `access_token` + Email/Postcode Verification** (`DEC-06` + `DEC-15`) | High + revocable | Supports manual `/track` entry | Requires `0005` migration | **Pending Owner approval** |
| **Customer Account / OTP Login** | Highest | Requires auth flow | Major schema/email dep | **Not approved** |

## 3. Temporary Restriction Notice

- Unauthenticated calls to `/api/bookings/{id}`, `/api/quotes/{id}`, and `/api/invoices/{id}` without a valid scoped token now return **`401 Unauthorized`** (and cross-customer tokens return **`403 Forbidden`**).
- Historical bookings/quotes/invoices created prior to VEL.05C do not have embedded tokens in old emails and are temporarily inaccessible via public lookup until `DEC-06` / `DEC-15` is approved and migrated.
