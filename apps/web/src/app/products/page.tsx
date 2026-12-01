'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, RotateCcw } from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';

const BRANDS = [
  'ALL',
  'TrackerShop',
  'ScorpionTrack',
  'Smartrack',
  'Tracker UK',
  'Meta Trak',
  'Vodafone',
  'TrackStar',
  'RoadAngel',
  'Autowatch',
  'VehicleSecure',
];

const CATEGORIES = [
  'ALL',
  'Magnetic GPS',
  'Personal GPS',
  'OBD Plug & Play',
  'Fleet & Haulage',
  'Asset & Plant',
  'Topup Credits',
  'Thatcham S5',
  'Thatcham S7',
  'Ghost Immobiliser',
  'Dash Cam Hardware',
];

const MAKES = [
  'ALL',
  'Range Rover',
  'Mercedes',
  'Audi',
  'Porsche',
  'Toyota',
  'Volkswagen',
  'Lexus',
  'Land Rover',
  'Tesla',
  'BMW',
  'Ford',
  'Bentley',
  'Jaguar',
  'Lotus',
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const install = searchParams.get('install') || 'ALL';
  const brand = searchParams.get('brand') || 'ALL';
  const category = searchParams.get('category') || 'ALL';
  const make = searchParams.get('make') || 'ALL';
  const inStock = searchParams.get('inStock') || 'ALL';
  const q = searchParams.get('q') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === 'ALL') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : '/products');
  };

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (install !== 'ALL') params.set('install', install);
    if (brand !== 'ALL') params.set('brand', brand);
    if (category !== 'ALL') params.set('category', category);
    if (make !== 'ALL') params.set('make', make);
    if (inStock !== 'ALL') params.set('inStock', inStock);
    if (q) params.set('q', q);

    apiFetch<{ items: Product[] }>(`/products?${params.toString()}`)
      .then((res) => setProducts(res.items))
      .finally(() => setLoading(false));
  }, [install, brand, category, make, inStock, q]);

  const pageTitle =
    brand !== 'ALL'
      ? `${brand} Trackers & Security`
      : category !== 'ALL'
      ? `${category} Systems`
      : make !== 'ALL'
      ? `${make} Trackers & Immobilisers`
      : install === 'without'
      ? 'Self-Install GPS Trackers (Without Installation)'
      : install === 'with'
      ? 'Professionally Fitted Trackers & Ghost Immobilisers'
      : 'All Vehicle & Fleet GPS Trackers';

  const withoutCount = products.filter((p) => !p.installRequired).length;
  const withCount = products.filter((p) => p.installRequired).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{pageTitle}</h1>
          <p className="text-sm text-slate-500 mt-1">
            UK Next-Day Dispatch for Self-Install • 3-Day Mobile Fitting SLA for Thatcham S5/S7 &amp; Ghost-II
          </p>
        </div>
        {q && (
          <div className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg font-semibold">
            Search: &ldquo;{q}&rdquo;{' '}
            <button type="button" onClick={() => updateFilter('q', '')} className="ml-1 underline">
              Clear
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <Filter className="w-4 h-4 text-blue-600" /> Filters
              </span>
              <button
                type="button"
                onClick={() => router.replace('/products')}
                className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Installation Type
              </h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { val: 'ALL', label: `All Matching (${products.length})` },
                  { val: 'without', label: `Without Installation (${withoutCount})` },
                  { val: 'with', label: `With Installation (${withCount})` },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => updateFilter('install', opt.val)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                      install === opt.val
                        ? 'bg-blue-600 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Brand</h3>
              <select
                value={brand}
                onChange={(e) => updateFilter('brand', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                {BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b === 'ALL' ? 'All Brands (10)' : b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Category</h3>
              <select
                value={category}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? 'All Categories' : c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Vehicle Manufacturer
              </h3>
              <select
                value={make}
                onChange={(e) => updateFilter('make', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                {MAKES.map((m) => (
                  <option key={m} value={m}>
                    {m === 'ALL' ? 'All Makes (Range Rover, BMW...)' : m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Availability
              </h3>
              <div className="space-y-1.5 text-sm">
                {[
                  { val: 'ALL', label: 'All Stock States' },
                  { val: 'true', label: 'In Stock Only' },
                  { val: 'false', label: 'Out of Stock (Orderable)' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => updateFilter('inStock', opt.val)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors ${
                      inStock === opt.val
                        ? 'bg-slate-900 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-4 text-sm text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{products.length}</strong> results
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500">Loading catalog...</div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 rounded-2xl border border-slate-200">
              <p className="font-semibold text-slate-900">No trackers match your filters.</p>
              <button
                type="button"
                onClick={() => router.replace('/products')}
                className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onOrderClick={setModalProduct} />
              ))}
            </div>
          )}
        </div>
      </div>

      <QuoteOrderModal
        isOpen={Boolean(modalProduct)}
        onClose={() => setModalProduct(null)}
        product={modalProduct}
      />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-8 text-slate-500">Loading filters...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
