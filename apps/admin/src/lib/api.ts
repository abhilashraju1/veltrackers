if (
  (process.env.VELTRACKERS_ISOLATED_MODE === 'test' || process.env.VELTRACKERS_ISOLATED_MODE === 'uat') &&
  (!process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL.includes(':4500'))
) {
  throw new Error(
    `ISOLATION VIOLATION: NEXT_PUBLIC_API_URL must be explicitly set to the isolated ${process.env.VELTRACKERS_ISOLATED_MODE} API URL`,
  );
}
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4500/api';

export const WEB_BASE =
  process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3005';

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  installRequired: boolean;
  certification: string;
  inStock: boolean;
  costPrice?: number;
  sellPrice: number;
  wasPrice?: number;
  fittingFee: number;
  fittingMinutes: number;
  subscriptionPlan: string;
  warrantyMonths: number;
  itemType?: 'GOODS' | 'SERVICE' | 'BUNDLE';
  status?: 'ACTIVE' | 'DRAFT';
  unit?: string;
  qtyOnHand?: number;
  reservedQty?: number;
  availableQty?: number;
  reorderPoint?: number;
  dailyCapacity?: number;
  summary: string;
  features: string[];
  specs?: {
    battery: string;
    ipRating: string;
    network: string;
    dimensions: string;
    compatibleMakes: string[];
  };
  whatsInBox?: string[];
  images?: string[];
  imageUrl: string;
}

export interface TruckTelemetry {
  id: string;
  unitCode: string;
  reg: string;
  driver: string;
  route: string;
  locationName: string;
  lat: number;
  lng: number;
  speedMph: number;
  status: 'Moving' | 'Idle' | 'Stopped';
  imei: string;
  fuelPct: number;
  lastPing: string;
  trail?: Array<[number, number]>;
  trailPoints?: Array<{ lat: number; lng: number; speedMph: number; recordedAt: string }>;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('vlt_token') : null;
  const headers: Record<string, string> = {
    ...(init?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((init?.headers as Record<string, string>) || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    cache: 'no-store',
    headers,
  });
  if (!res.ok) {
    const errText = await res.text();
    let msg = errText || `API Error ${res.status}`;
    try {
      const parsed = JSON.parse(errText);
      if (parsed?.message) msg = parsed.message;
    } catch {
      // plain text error
    }
    const err: Error & { status?: number } = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res.json();
}
