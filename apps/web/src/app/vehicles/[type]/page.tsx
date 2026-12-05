'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, ChevronRight, Info, ShieldCheck } from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';
import { VehicleProtectionFinder } from '@/components/home/VehicleProtectionFinder';
import { ErrorRecoveryBanner, ProductSkeletonGrid } from '@/components/ui/Primitives';

const VEHICLE_META: Record<
  string,
  {
    title: string;
    shortTitle: string;
    subtitle: string;
    image: string;
    imageAlt: string;
    filterCategories: string[];
  }
> = {
  cars: {
    title: 'Cars & Keyless 4x4 Security',
    shortTitle: 'Cars & 4x4s',
    subtitle:
      'Thatcham S5+, S7, and Autowatch Ghost-II solutions for luxury SUVs, performance cars, and keyless entry vehicles.',
    image: '/images/vel06/hero-luxury-suv-white.jpg',
    imageAlt: 'Luxury British SUV in white studio representing car and 4x4 security',
    filterCategories: ['Thatcham S5', 'Thatcham S7', 'Ghost Immobiliser'],
  },
  vans: {
    title: 'Vans & Commercial Fleet Tracking',
    shortTitle: 'Vans & Commercial',
    subtitle:
      'OBD-II plug-and-play fleet units, magnetic pods, and hardwired trackers for trades, couriers, and commercial vans.',
    image: '/images/vel06/commercial-fleet-white.jpg',
    imageAlt: 'Modern commercial transit van in pearl-white studio',
    filterCategories: ['OBD Plug & Play', 'Fleet & Haulage', 'Magnetic GPS'],
  },
  motorhomes: {
    title: 'Motorhomes, Caravans & Leisure',
    shortTitle: 'Motorhomes',
    subtitle:
      'Thatcham S7 insurance-approved and battery-terminal self-fit trackers designed for UK touring and seasonal storage.',
    image: '/images/vel06/motorhomes-white.jpg',
    imageAlt: 'Touring motorhome vehicle on white studio background',
    filterCategories: ['Thatcham S7', 'Asset & Plant', 'Magnetic GPS'],
  },
  'plant-machinery': {
    title: 'Plant, HGV Trailers & Machinery',
    shortTitle: 'Plant & Machinery',
    subtitle:
      'Long-life magnetic pods, rugged asset beacons, and hardwired gateways for excavators, skips, and trailers.',
    image: '/images/vel06/plant-machinery-white.jpg',
    imageAlt: 'Compact hydraulic excavator plant machinery on white studio background',
    filterCategories: ['Asset & Plant', 'Magnetic GPS', 'Fleet & Haulage'],
  },
};

export default function VehicleCategoryPage() {
  const params = useParams<{ type: string }>();
  const searchParams = useSearchParams();
  const type = params?.type || 'cars';
  const isKnownType = Boolean(VEHICLE_META[type]);
  const meta = VEHICLE_META[type] || VEHICLE_META.cars;

  const initialInstall = (searchParams.get('install') as 'ALL' | 'with' | 'without') || 'ALL';
  const passedReg = searchParams.get('reg') || '';
  const passedPostcode = searchParams.get('postcode') || '';

  const [installFilter, setInstallFilter] = useState<'ALL' | 'with' | 'without'>(initialInstall);

  useEffect(() => {
    const next = (searchParams.get('install') as 'ALL' | 'with' | 'without') || 'ALL';
    setInstallFilter(next);
  }, [searchParams]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  const loadCategoryProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<{ items: Product[] }>('/products');
      setProducts((res.items || []).filter((p) => meta.filterCategories.includes(p.category)));
    } catch {
      setError('Unable to load compatible category products right now.');
    } finally {
      setLoading(false);
    }
  }, [meta.filterCategories]);

  useEffect(() => {
    loadCategoryProducts();
  }, [loadCategoryProducts]);

  const filteredProducts = useMemo(() => {
    if (installFilter === 'with') return products.filter((p) => p.installRequired);
    if (installFilter === 'without') return products.filter((p) => !p.installRequired);
    return products;
  }, [products, installFilter]);

  const relatedCategories = Object.entries(VEHICLE_META).filter(([slug]) => slug !== type);

  return (
    <div className="bg-white min-h-screen">
      {/* White-First Vehicle Category Header */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
              <Link href="/" className="hover:text-[#2563EB]">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <Link href="/products" className="hover:text-[#2563EB]">
                Catalogue
              </Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-[#0B1220] font-semibold">{meta.shortTitle}</span>
            </nav>

            {!isKnownType && (
              <p className="text-xs font-medium text-[#92400E] bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 w-fit">
                Showing default Cars &amp; 4x4s category for “{type}”.
              </p>
            )}

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Category-Matched Security Hardware
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B1220] tracking-tight">
              {meta.title}
            </h1>

            <p className="text-sm sm:text-base text-[#64748B] max-w-2xl leading-relaxed">
              {meta.subtitle}
            </p>

            {(passedReg || passedPostcode) && (
              <div className="inline-flex flex-wrap items-center gap-2 text-xs bg-white border border-[#E2E8F0] rounded-xl px-3.5 py-2 text-[#1E293B]">
                <Info className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                <span>
                  Finder selection:{' '}
                  {passedReg && <strong className="font-mono">{passedReg}</strong>}{' '}
                  {passedPostcode && <span className="font-mono">({passedPostcode})</span>} — general category
                  products shown below; confirm exact vehicle compatibility at quote/booking.
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 overflow-hidden">
              <img
                src={meta.image}
                alt={meta.imageAlt}
                className="w-full h-auto object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filtered Category Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p aria-live="polite" className="text-sm text-[#64748B] font-medium">
            {loading
              ? 'Loading category hardware...'
              : `Showing ${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'} in ${meta.shortTitle}`}
          </p>

          <div className="inline-flex p-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] self-start">
            {[
              { value: 'ALL', label: 'All Options' },
              { value: 'with', label: 'Professionally Fitted' },
              { value: 'without', label: 'Self-Install' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setInstallFilter(tab.value as 'ALL' | 'with' | 'without')}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  installFilter === tab.value
                    ? 'bg-white text-[#0B1220] shadow-xs border border-[#E2E8F0]'
                    : 'text-[#64748B] hover:text-[#0B1220]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error && <ErrorRecoveryBanner message={error} onRetry={loadCategoryProducts} />}

        {loading ? (
          <ProductSkeletonGrid count={3} />
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} onOrderClick={setModalProduct} />
            ))}
          </div>
        ) : (
          !error && (
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[#0B1220]">
                No products matched this installation preference in {meta.shortTitle}.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setInstallFilter('ALL')}
                  className="min-h-[40px] px-4 rounded-xl bg-[#2563EB] text-white text-xs font-semibold"
                >
                  Show All in {meta.shortTitle}
                </button>
                <Link
                  href="/products"
                  className="min-h-[40px] inline-flex items-center px-4 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0B1220]"
                >
                  Browse Full Catalogue
                </Link>
              </div>
            </div>
          )
        )}
      </section>

      {/* Related Vehicle Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <h2 className="font-display text-xl font-bold text-[#0B1220] mb-4">
          Explore other vehicle categories
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedCategories.map(([slug, item]) => (
            <Link
              key={slug}
              href={`/vehicles/${slug}`}
              className="group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white hover:border-[#2563EB]/60 p-5 flex items-center justify-between gap-4 transition-all"
            >
              <div>
                <h3 className="font-display font-bold text-sm text-[#0B1220] group-hover:text-[#2563EB]">
                  {item.shortTitle}
                </h3>
                <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{item.subtitle}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#2563EB] shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* Preserved VEL.06 Vehicle Protection Finder */}
      <VehicleProtectionFinder />

      {modalProduct && (
        <QuoteOrderModal
          isOpen={Boolean(modalProduct)}
          onClose={() => setModalProduct(null)}
          product={modalProduct}
          initialVehicle={{
            category: isKnownType ? type : 'cars',
            reg: passedReg,
            postcode: passedPostcode,
          }}
        />
      )}
    </div>
  );
}
