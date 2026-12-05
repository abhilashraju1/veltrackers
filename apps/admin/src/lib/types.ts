export type StaffRole =
  | 'OWNER_ADMIN'
  | 'PLATFORM_ADMIN'
  | 'OFFICE_ADMIN'
  | 'INSTALLER_OWN';

export interface StaffUser {
  id?: string;
  name: string;
  email: string;
  role: StaffRole | string;
}

export type AdminSection =
  | 'dashboard'
  | 'enquiries'
  | 'quotations'
  | 'customers'
  | 'follow-ups'
  | 'bookings'
  | 'orders'
  | 'payments'
  | 'invoices'
  | 'inventory'
  | 'installations'
  | 'fleet'
  | 'notifications'
  | 'feedback';

export interface CustomerVehicle {
  reg?: string;
  make?: string;
  model?: string;
  year?: number | string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  postcode: string;
  source: string;
  vehicles: CustomerVehicle[];
}

export interface EnquiryRecord {
  id: string;
  customerId?: string | null;
  customerName: string;
  phone?: string;
  email?: string;
  channel: string;
  vehicleReg: string;
  productName: string;
  score?: number;
  status: string;
  isOutOfStockRequest?: boolean;
  createdAt?: string;
}

export interface FollowUpRecord {
  id: string;
  customerName: string;
  channel: string;
  dueAt: string;
  step: string;
  status: string;
  note?: string;
}

export interface QuotationRecord {
  id: string;
  customerId?: string | null;
  customerName: string;
  channel: string;
  contactTarget: string;
  vehicleReg: string;
  productName: string;
  subtotal: number;
  vat: number;
  total: number;
  status: string;
  payLink?: string;
  replySentAt?: string | null;
  lastReplyText?: string | null;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  productName: string;
  total: number;
  paymentMethod?: string;
  status: string;
  channel?: string;
  createdAt?: string;
}

export interface BookingRecord {
  id: string;
  quoteId?: string | null;
  productId?: string | null;
  customerName: string;
  customerEmail?: string;
  vehicleReg: string;
  slotDate: string;
  slotTime: string;
  status: string;
}

export interface InvoiceRecord {
  id: string;
  bookingId?: string | null;
  quoteId?: string | null;
  customerName: string;
  customerEmail?: string;
  productName: string;
  total: number;
  status: string;
  issuedAt: string;
}

export interface InstallationJob {
  id: string;
  customerName: string;
  vehicleReg: string;
  productName: string;
  installer?: string | null;
  location?: string | null;
  slot?: string | null;
  slaDue?: string | null;
  status: string;
}

export interface InstallerRecord {
  id: string;
  name: string;
  areas: string;
  skills: string;
  region: string;
  dailyCapacity: number;
  active: boolean;
}

export interface InboxThreadRecord {
  id: string;
  customerName: string;
  channel: string;
  handle: string;
  quoteId?: string | null;
  status: string;
  messages: Array<{ from: string; text: string; time?: string }>;
}

export interface EmailLogRecord {
  id: string;
  recipientEmail: string;
  subject: string;
  eventType: string;
  sentAt: string;
}

export interface FeedbackRecord {
  id: string;
  bookingId?: string | null;
  customerName: string;
  rating: number;
  comment?: string | null;
  socialChannel?: string | null;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actor: string;
  action: string;
  entity: string;
  detail: string;
  time: string;
}

export interface CrmOverview {
  kpis: {
    customers: number;
    enquiries: number;
    pendingFollowUps: number;
    quotationsReady: number;
    orders: number;
    activeInstallations: number;
    fleetTrucksOnline: number;
  };
  customers: CustomerRecord[];
  enquiries: EnquiryRecord[];
  followUps: FollowUpRecord[];
  quotations: QuotationRecord[];
  orders: OrderRecord[];
  installations: InstallationJob[];
  inboxThreads: InboxThreadRecord[];
  installers: InstallerRecord[];
  bookings: BookingRecord[];
  invoices: InvoiceRecord[];
  feedback: FeedbackRecord[];
  emailLogs: EmailLogRecord[];
  auditLogs: AuditLogRecord[];
}

export function isCrmRole(role?: string): boolean {
  return role === 'OWNER_ADMIN' || role === 'PLATFORM_ADMIN' || role === 'OFFICE_ADMIN';
}

export function isInstallerRole(role?: string): boolean {
  return role === 'INSTALLER_OWN';
}

export function canDeleteProducts(role?: string): boolean {
  return role === 'OWNER_ADMIN' || role === 'PLATFORM_ADMIN';
}

export function canAccessSection(role: string | undefined, section: AdminSection): boolean {
  if (!role) return false;
  if (isInstallerRole(role)) {
    return section === 'installations';
  }
  return isCrmRole(role);
}

export function formatGBP(value: number | undefined | null): string {
  const num = Number(value ?? 0);
  return `£${num.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
