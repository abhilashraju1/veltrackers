import { Product } from '@/lib/api';

export interface ProductPackageOption {
  id: string;
  label: string;
  price: number;
  recurringNote: string;
}

/**
 * Mirrors apps/api/src/pricing.ts package rules for consistent UI + server-side validation.
 */
export function getProductPackages(product: Product): ProductPackageOption[] {
  const base = Number(product.sellPrice);
  const slug = (product.slug || '').toLowerCase();

  const isStandaloneGhost =
    slug === 'ghost-immobiliser' ||
    slug === 'autowatch-ghost-3-can-fd-immobiliser' ||
    slug === 'autowatch-ghost-ii-immobiliser-installed';

  const isPreBundled = slug.includes('bundle') || slug.includes('package');

  if (isStandaloneGhost) {
    return [
      {
        id: 'std',
        label: 'Standalone Unit (Mobile Fitted)',
        price: base,
        recurringNote: product.subscriptionPlan || 'No mandatory subscription',
      },
      {
        id: 's7',
        label: 'Add Thatcham S7 Tracker Bundle',
        price: base + 100,
        recurringNote: 'Monitoring subscription applies per S7 plan',
      },
      {
        id: 's5',
        label: 'Add Thatcham S5+ Tracker Bundle',
        price: base + 200,
        recurringNote: 'Monitoring subscription applies per S5+ plan',
      },
    ];
  }

  if (isPreBundled) {
    return [
      {
        id: 'std',
        label: 'Complete Bundle (UK Mobile Fitting Included)',
        price: base,
        recurringNote: product.subscriptionPlan || 'See specification details',
      },
    ];
  }

  if (product.installRequired) {
    return [
      {
        id: 'std',
        label: 'Hardware + UK Mobile Fitting',
        price: base,
        recurringNote: product.subscriptionPlan || 'Monitoring plan confirmed at booking',
      },
      {
        id: '3yr',
        label: 'Hardware + Fitting + 3-Yr Monitoring',
        price: base + 249,
        recurringNote: '36 months monitoring included',
      },
    ];
  }

  return [
    {
      id: 'std',
      label: 'Hardware Only (Self-Install)',
      price: base,
      recurringNote: product.subscriptionPlan || 'Self-install SIM / plan options',
    },
    {
      id: 'sim90',
      label: 'Hardware + 90-Day Roaming Credit',
      price: base + 35,
      recurringNote: 'Includes 90 days roaming credit',
    },
  ];
}
