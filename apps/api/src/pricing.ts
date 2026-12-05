/**
 * VELTRACKERS Authoritative Server-Side Pricing & Package Validation
 * Mirrors existing product package rules without inventing new discounts or tax rules.
 */

export interface ResolvedPackagePrice {
  packageId: string;
  packageLabel: string;
  unitPrice: number;
  subtotal: number;
  vat: number;
  total: number;
}

export function getAllowedPackagesForProduct(product: {
  slug: string;
  name: string;
  sell_price: number;
  install_required: number | boolean;
  subscription_plan?: string;
}): Array<{ id: string; label: string; price: number }> {
  const base = Number(product.sell_price);
  const slug = (product.slug || '').toLowerCase();
  const installRequired = Boolean(product.install_required);

  const isStandaloneGhost =
    slug === 'ghost-immobiliser' ||
    slug === 'autowatch-ghost-3-can-fd-immobiliser' ||
    slug === 'autowatch-ghost-ii-immobiliser-installed';

  const isPreBundled = slug.includes('bundle') || slug.includes('package');

  if (isStandaloneGhost) {
    return [
      { id: 'std', label: 'Standalone Unit (Mobile Fitted)', price: base },
      { id: 's7', label: 'Add Thatcham S7 Tracker Bundle', price: base + 100 },
      { id: 's5', label: 'Add Thatcham S5+ Tracker Bundle', price: base + 200 },
    ];
  }
  if (isPreBundled) {
    return [{ id: 'std', label: 'Complete Bundle (UK Mobile Fitting Included)', price: base }];
  }
  if (installRequired) {
    return [
      { id: 'std', label: 'Hardware + UK Mobile Fitting', price: base },
      { id: '3yr', label: 'Hardware + Fitting + 3-Yr Monitoring', price: base + 249 },
    ];
  }
  return [
    { id: 'std', label: 'Hardware Only (Self-Install)', price: base },
    { id: 'sim90', label: 'Hardware + 90-Day Roaming Credit', price: base + 35 },
  ];
}

export function resolveAuthoritativeProductPrice(
  product: {
    slug: string;
    name: string;
    sell_price: number;
    install_required: number | boolean;
  },
  requestedPackageId?: string,
  quantity: number = 1,
): { ok: true; data: ResolvedPackagePrice } | { ok: false; message: string } {
  if (!Number.isInteger(quantity) || quantity !== 1) {
    return { ok: false, message: 'Invalid quantity: only quantity 1 is supported per booking/quote' };
  }
  const base = Number(product.sell_price);
  if (!Number.isFinite(base) || base <= 0) {
    return { ok: false, message: 'Invalid product pricing configuration' };
  }

  const pkgId = (requestedPackageId || 'std').trim();
  const allowed = getAllowedPackagesForProduct(product);
  const match = allowed.find((p) => p.id === pkgId);
  if (!match) {
    return { ok: false, message: `Unsupported package '${pkgId}' for this product` };
  }

  const total = Number((match.price * quantity).toFixed(2));
  const subtotal = Number((total / 1.2).toFixed(2));
  const vat = Number((total - subtotal).toFixed(2));

  return {
    ok: true,
    data: {
      packageId: match.id,
      packageLabel: match.label,
      unitPrice: Number(match.price.toFixed(2)),
      subtotal,
      vat,
      total,
    },
  };
}
