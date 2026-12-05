'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronRight,
  GitCompareArrows,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';
import { ProductCard } from '@/components/ProductCard';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';
import { ComparisonModal, ComparisonTray } from '@/components/ProductComparisonPreview';
import { ErrorRecoveryBanner, ProductSkeletonGrid } from '@/components/ui/Primitives';

const FALLBACK_BRANDS = [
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

const FALLBACK_CATEGORIES = [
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

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc';

function FilterSidebarBody({
  install,
  brand,
  category,
  make,
  inStock,
  allBrands,
  allCategories,
  onUpdate,
  onClearAll,
  idPrefix,
}: {
  install: string;
  brand: string;
  category: string;
  make: string;
  inStock: string;
  allBrands: string[];
  allCategories: string[];
  onUpdate: (key: string, val: string) => void;
  onClearAll: () => void;
  idPrefix: string;
}) {
  return (
    <div className="space-y-6 text-sm">
      <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
        <span className="font-display font-bold text-[#0B1220]">Refine Hardware</span>
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" /> Reset
        </button>
      </div>

      {/* Installation Type */}
      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
          Installation Type
        </legend>
        {[
          { value: 'ALL', label: 'All Hardware' },
          { value: 'without', label: 'Self-Install' },
          { value: 'with', label: 'Professionally Fitted' },
        ].map((opt) => (
          <label
            key={opt.value}
            className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs font-medium text-[#1E293B]"
          >
            <input
              type="radio"
              name={`${idPrefix}-install`}
              checked={install === opt.value}
              onChange={() => onUpdate('install', opt.value)}
              className="w-4 h-4 accent-[#2563EB]"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </fieldset>

      {/* Availability */}
      <fieldset className="space-y-2 pt-2 border-t border-[#E2E8F0]">
        <legend className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
          Availability
        </legend>
        {[
          { value: 'ALL', label: 'All Stock Statuses' },
          { value: 'true', label: 'In Stock Only' },
        ].map((opt) => (
          <label
            key={opt.value}
            className="flex items-center gap-2.5 min-h-[36px] cursor-pointer text-xs font-medium text-[#1E293B]"
          >
            <input
              type="radio"
              name={`${idPrefix}-stock`}
              checked={inStock === opt.value}
              onChange={() => onUpdate('inStock', opt.value)}
              className="w-4 h-4 accent-[#2563EB]"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </fieldset>

      {/* Category */}
      <div className="pt-2 border-t border-[#E2E8F0]">
        <label
          htmlFor={`${idPrefix}-category`}
          className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2"
        >
          Category
        </label>
        <select
          id={`${idPrefix}-category`}
          value={category}
          onChange={(e) => onUpdate('category', e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#0B1220]"
        >
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {c === 'ALL' ? 'All Categories' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Brand */}
      <div>
        <label
          htmlFor={`${idPrefix}-brand`}
          className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2"
        >
          Brand
        </label>
        <select
          id={`${idPrefix}-brand`}
          value={brand}
          onChange={(e) => onUpdate('brand', e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#0B1220]"
        >
          {allBrands.map((b) => (
            <option key={b} value={b}>
              {b === 'ALL' ? 'All Brands' : b}
            </option>
          ))}
        </select>
      </div>

      {/* Vehicle Make */}
      <div>
        <label
          htmlFor={`${idPrefix}-make`}
          className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2"
        >
          Vehicle Make
        </label>
        <select
          id={`${idPrefix}-make`}
          value={make}
          onChange={(e) => onUpdate('make', e.target.value)}
          className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#0B1220]"
        >
          {MAKES.map((m) => (
            <option key={m} value={m}>
              {m === 'ALL' ? 'All Vehicle Makes' : m}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const install = searchParams.get('install') || 'ALL';
  const brand = searchParams.get('brand') || 'ALL';
  const category = searchParams.get('category') || 'ALL';
  const make = searchParams.get('make') || 'ALL';
  const inStock = searchParams.get('inStock') || 'ALL';
  const q = searchParams.get('q') || '';
  const sort = (searchParams.get('sort') as SortOption) || 'default';
  const compareParam = searchParams.get('comparePreview') === '1';

  const [searchInput, setSearchInput] = useState(q);
  const [products, setProducts] = useState<Product[]>([]);
  const [allBrands, setAllBrands] = useState<string[]>(FALLBACK_BRANDS);
  const [allCategories, setAllCategories] = useState<string[]>(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Isolated Comparison Preview (DEC-09 pending — disabled by default unless ?comparePreview=1 or toggled in session)
  const [comparePreviewEnabled, setComparePreviewEnabled] = useState(compareParam);
  const [compareItems, setCompareItems] = useState<Product[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const mobileFilterBtnRef = useRef<HTMLButtonElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    setComparePreviewEnabled(compareParam);
  }, [compareParam]);

  useEffect(() => {
    apiFetch<{ items: Product[] }>('/products')
      .then((res) => {
        const bSet = Array.from(new Set(res.items.map((p) => p.brand).filter(Boolean))).sort();
        const cSet = Array.from(new Set(res.items.map((p) => p.category).filter(Boolean))).sort();
        if (bSet.length > 0) setAllBrands(['ALL', ...bSet]);
        if (cSet.length > 0) setAllCategories(['ALL', ...cSet]);
      })
      .catch(() => {});
  }, []);

  const updateFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value || value === 'ALL' || (key === 'sort' && value === 'default')) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      const qs = params.toString();
      router.replace(qs ? `/products?${qs}` : '/products');
    },
    [router, searchParams],
  );

  // Debounce search input to avoid duplicate API requests on every keystroke
  useEffect(() => {
    if (searchInput === q) return;
    const timer = setTimeout(() => {
      updateFilter('q', searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, q, updateFilter]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (install !== 'ALL') params.set('install', install);
      if (brand !== 'ALL') params.set('brand', brand);
      if (category !== 'ALL') params.set('category', category);
      if (make !== 'ALL') params.set('make', make);
      if (inStock !== 'ALL') params.set('inStock', inStock);
      if (q) params.set('q', q);

      const res = await apiFetch<{ items: Product[] }>(`/products?${params.toString()}`);
      setProducts(res.items || []);
    } catch {
      setError('Unable to load the product catalogue right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [install, brand, category, make, inStock, q]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    document.body.style.overflow = 'hidden';
    setTimeout(() => closeDrawerBtnRef.current?.focus(), 10);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileFilterOpen(false);
        mobileFilterBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFilterOpen]);

  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 24;

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sort === 'price-asc') return list.sort((a, b) => a.sellPrice - b.sellPrice);
    if (sort === 'price-desc') return list.sort((a, b) => b.sellPrice - a.sellPrice);
    if (sort === 'name-asc') return list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'name-desc') return list.sort((a, b) => b.name.localeCompare(a.name));
    return list;
  }, [products, sort]);

  useEffect(() => {
    setCurrentPage(1);
  }, [install, brand, category, make, inStock, q, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PAGE_SIZE));
  const paginatedProducts = useMemo(
    () => sortedProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [sortedProducts, currentPage],
  );

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string }> = [];
    if (install === 'without') chips.push({ key: 'install', label: 'Self-Install' });
    if (install === 'with') chips.push({ key: 'install', label: 'Professionally Fitted' });
    if (brand !== 'ALL') chips.push({ key: 'brand', label: `Brand: ${brand}` });
    if (category !== 'ALL') chips.push({ key: 'category', label: `Category: ${category}` });
    if (make !== 'ALL') chips.push({ key: 'make', label: `Make: ${make}` });
    if (inStock !== 'ALL') chips.push({ key: 'inStock', label: 'In Stock Only' });
    if (q) chips.push({ key: 'q', label: `Search: "${q}"` });
    return chips;
  }, [install, brand, category, make, inStock, q]);

  const clearAllFilters = () => {
    setSearchInput('');
    router.replace(comparePreviewEnabled ? '/products?comparePreview=1' : '/products');
  };

  const toggleCompareItem = (product: Product) => {
    setCompareItems((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, product];
    });
  };

  const pageTitle =
    brand !== 'ALL'
      ? `${brand} Trackers & Security`
      : category !== 'ALL'
      ? `${category} Systems`
      : make !== 'ALL'
      ? `${make} Compatible Security`
      : install === 'without'
      ? 'Self-Install GPS Trackers'
      : install === 'with'
      ? 'Professionally Fitted Systems'
      : 'Vehicle & Fleet Security Catalogue';

  return (
    <div className="bg-white min-h-screen">
      {/* White-First Editorial Catalogue Header */}
      <section className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#64748B]">
            <Link href="/" className="hover:text-[#2563EB]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <Link href="/products" className="hover:text-[#2563EB]">
              All Trackers
            </Link>
            {category !== 'ALL' && (
              <>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="text-[#0B1220] font-semibold">{category}</span>
              </>
            )}
            {brand !== 'ALL' && (
              <>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="text-[#0B1220] font-semibold">{brand}</span>
              </>
            )}
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] mb-1.5">
                Veltrackers Hardware Catalogue
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0B1220] tracking-tight">
                {pageTitle}
              </h1>
              <p className="mt-2 text-sm text-[#64748B]">
                Explore verified Thatcham S5/S7 systems, Ghost-II immobilisers, and self-install GPS units.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/products?install=without"
                className={`min-h-[40px] inline-flex items-center px-3.5 rounded-xl border text-xs font-semibold transition-colors ${
                  install === 'without'
                    ? 'bg-[#0B1220] text-white border-[#0B1220]'
                    : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                }`}
              >
                Self-Install
              </Link>
              <Link
                href="/products?install=with"
                className={`min-h-[40px] inline-flex items-center px-3.5 rounded-xl border text-xs font-semibold transition-colors ${
                  install === 'with'
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                }`}
              >
                Professionally Fitted
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-[#E2E8F0] p-5 sticky top-28">
          <FilterSidebarBody
            install={install}
            brand={brand}
            category={category}
            make={make}
            inStock={inStock}
            allBrands={allBrands}
            allCategories={allCategories}
            onUpdate={updateFilter}
            onClearAll={clearAllFilters}
            idPrefix="desktop"
          />
        </aside>

        {/* Main Results Area */}
        <div className="lg:col-span-9 space-y-5">
          {/* Toolbar: Search, Sort, Mobile Filter Button, Compare Preview Toggle */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1">
              <button
                ref={mobileFilterBtnRef}
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden min-h-[44px] px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0B1220] inline-flex items-center gap-1.5 shrink-0"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                Filters
              </button>

              <div className="relative flex-1 max-w-md">
                <label htmlFor="catalogue-search" className="sr-only">
                  Search catalogue products
                </label>
                <Search
                  className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="catalogue-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search trackers, SKUs, Ghost-II..."
                  className="w-full h-11 pl-9 pr-8 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220] placeholder:text-[#64748B] outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchInput('');
                      updateFilter('q', '');
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B1220]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2">
                <label htmlFor="catalogue-sort" className="text-xs font-semibold text-[#64748B] whitespace-nowrap">
                  Sort by
                </label>
                <select
                  id="catalogue-sort"
                  value={sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0B1220]"
                >
                  <option value="default">Default Order</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>

              <button
                type="button"
                aria-pressed={comparePreviewEnabled}
                onClick={() => {
                  const next = !comparePreviewEnabled;
                  setComparePreviewEnabled(next);
                  if (!next) {
                    setCompareItems([]);
                    setCompareModalOpen(false);
                  }
                }}
                className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  comparePreviewEnabled
                    ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                    : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F8FAFC]'
                }`}
              >
                <GitCompareArrows className="w-4 h-4" aria-hidden="true" />
                Compare Preview
              </button>
            </div>
          </div>

          {/* Result Count + Active Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-xs sm:text-sm text-[#64748B] font-medium">
              {loading
                ? 'Loading catalogue...'
                : `Showing ${sortedProducts.length} ${sortedProducts.length === 1 ? 'product' : 'products'}`}
            </p>

            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => {
                      if (chip.key === 'q') setSearchInput('');
                      updateFilter(chip.key, chip.key === 'q' ? '' : 'ALL');
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-[#64748B] hover:text-[#0B1220] underline px-1"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {error && <ErrorRecoveryBanner message={error} onRetry={fetchProducts} />}

          {loading ? (
            <ProductSkeletonGrid count={6} />
          ) : paginatedProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {paginatedProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onOrderClick={setModalProduct}
                    compareEnabled={comparePreviewEnabled}
                    isCompared={compareItems.some((item) => item.id === p.id)}
                    compareDisabled={compareItems.length >= 3}
                    onToggleCompare={toggleCompareItem}
                  />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
                  <span className="text-xs text-[#64748B]">
                    Page <strong className="text-[#0B1220]">{currentPage}</strong> of{' '}
                    <strong className="text-[#0B1220]">{totalPages}</strong> ({sortedProducts.length} products)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => {
                        setCurrentPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="min-h-[40px] px-3.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0B1220] hover:bg-[#F8FAFC] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => {
                        setCurrentPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="min-h-[40px] px-3.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0B1220] hover:bg-[#F8FAFC] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            !error && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-12 text-center space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0B1220]">
                  No trackers matched your filters
                </h2>
                <p className="text-sm text-[#64748B] max-w-md mx-auto">
                  Try removing one of your active filters or resetting the search to view all available security
                  hardware.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="min-h-[44px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            )
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className="fixed inset-0 z-50 lg:hidden bg-[#0B1220]/40 backdrop-blur-xs flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileFilterOpen(false);
              mobileFilterBtnRef.current?.focus();
            }
          }}
        >
          <div className="w-full max-w-sm bg-white h-full overflow-y-auto p-5 border-l border-[#E2E8F0] shadow-2xl flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E2E8F0]">
                <h2 className="font-display font-bold text-base text-[#0B1220]">Filter Catalogue</h2>
                <button
                  ref={closeDrawerBtnRef}
                  type="button"
                  aria-label="Close filters"
                  onClick={() => {
                    setMobileFilterOpen(false);
                    mobileFilterBtnRef.current?.focus();
                  }}
                  className="w-10 h-10 rounded-xl border border-[#E2E8F0] flex items-center justify-center text-[#0B1220]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <FilterSidebarBody
                install={install}
                brand={brand}
                category={category}
                make={make}
                inStock={inStock}
                allBrands={allBrands}
                allCategories={allCategories}
                onUpdate={updateFilter}
                onClearAll={clearAllFilters}
                idPrefix="mobile"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileFilterOpen(false);
                mobileFilterBtnRef.current?.focus();
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
            >
              Show {sortedProducts.length} Results
            </button>
          </div>
        </div>
      )}

      {comparePreviewEnabled && (
        <ComparisonTray
          items={compareItems}
          onRemove={(id) => setCompareItems((prev) => prev.filter((p) => p.id !== id))}
          onClear={() => setCompareItems([])}
          onOpenModal={() => setCompareModalOpen(true)}
        />
      )}

      <ComparisonModal
        isOpen={compareModalOpen}
        items={compareItems}
        onClose={() => setCompareModalOpen(false)}
        onRemove={(id) => setCompareItems((prev) => prev.filter((p) => p.id !== id))}
      />

      {modalProduct && (
        <QuoteOrderModal
          isOpen={Boolean(modalProduct)}
          onClose={() => setModalProduct(null)}
          product={modalProduct}
        />
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 text-sm text-[#64748B]">Loading catalogue...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
