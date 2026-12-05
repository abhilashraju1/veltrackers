'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Lock,
  Maximize2,
  PackageCheck,
  Radio,
  ShieldCheck,
  Wrench,
  X,
  ZoomIn,
} from 'lucide-react';
import { Product } from '@/lib/api';
import { getProductPackages } from '@/lib/packages';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';

export function ProductDetailInteractive({ product }: { product: Product }) {
  const gallery = product.images && product.images.length > 0 ? product.images : [product.imageUrl];
  const [activeIdx, setActiveIdx] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'specs' | 'box' | 'install' | 'faq'>('specs');
  const [modalOpen, setModalOpen] = useState(false);

  const zoomTriggerRef = useRef<HTMLButtonElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);

  const activeImg = gallery[activeIdx] || product.imageUrl;

  useEffect(() => {
    setImgError(false);
  }, [activeImg]);

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = 'hidden';
    setTimeout(() => lightboxCloseRef.current?.focus(), 10);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        zoomTriggerRef.current?.focus();
      } else if (e.key === 'ArrowRight' && gallery.length > 1) {
        setActiveIdx((prev) => (prev + 1) % gallery.length);
      } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setActiveIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, gallery.length]);

  const packages = getProductPackages(product);

  const [selectedPkgId, setSelectedPkgId] = useState(packages[0].id);
  const activePkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const saving =
    product.wasPrice && product.wasPrice > activePkg.price
      ? Math.round((product.wasPrice - activePkg.price) * 100) / 100
      : 0;
  const klarnaMonthly = (activePkg.price / 3).toFixed(2);

  const modalProduct: Product & { packageId?: string } = {
    ...product,
    packageId: activePkg.id,
  };

  return (
    <div className="space-y-12 pb-20 lg:pb-0">
      {/* White-First Apple/Stripe-Inspired Product Configurator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-8 items-start">
        {/* Left: Sticky Multi-Image Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3.5">
          <div className="relative bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-6 flex items-center justify-center h-72 sm:h-[360px] xl:h-[400px] overflow-hidden">
            {!imgError && activeImg ? (
              <img
                src={activeImg}
                alt={`${product.name} — view ${activeIdx + 1}`}
                onError={() => setImgError(true)}
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-full max-w-full object-contain transition-transform duration-300 cursor-zoom-in ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />
            ) : (
              <div className="text-sm text-[#64748B] text-center px-6">
                Image preview unavailable for {product.name}
              </div>
            )}

            {saving > 0 && (
              <span className="absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-lg bg-[#0B1220] text-white">
                Save £{saving}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#64748B]">
              {gallery.length > 1 ? `View ${activeIdx + 1} of ${gallery.length}` : 'Product image'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-pressed={zoomed}
                aria-label={zoomed ? 'Reset image zoom' : 'Zoom product image'}
                className="min-h-[36px] px-3 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0B1220] hover:bg-[#F8FAFC] inline-flex items-center gap-1.5"
              >
                <ZoomIn className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                {zoomed ? 'Reset' : 'Zoom'}
              </button>
              <button
                ref={zoomTriggerRef}
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen gallery"
                className="min-h-[36px] px-3 rounded-xl bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0B1220] hover:bg-[#F8FAFC] inline-flex items-center gap-1.5"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                Full Screen
              </button>
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5" role="list" aria-label="Product thumbnails">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => {
                    setActiveIdx(i);
                    setZoomed(false);
                  }}
                  aria-label={`Select product image ${i + 1}`}
                  aria-current={activeIdx === i ? 'true' : undefined}
                  className={`rounded-xl border p-2 bg-[#F8FAFC] h-20 flex items-center justify-center transition-all ${
                    activeIdx === i
                      ? 'border-[#2563EB] ring-2 ring-[#EFF6FF] bg-white'
                      : 'border-[#E2E8F0] hover:border-[#64748B]'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} thumbnail ${i + 1}`}
                    className="max-h-full max-w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Information, Package Configuration & Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/products?brand=${encodeURIComponent(product.brand)}`}
              className="px-2.5 py-1 rounded-md bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold uppercase hover:bg-blue-100"
            >
              {product.brand}
            </Link>
            <span className="px-2.5 py-1 rounded-md bg-[#F1F5F9] text-[#1E293B] text-xs font-mono">
              {product.sku}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border ${
                product.installRequired
                  ? 'bg-white text-[#0B1220] border-[#E2E8F0]'
                  : 'bg-[#ECFDF5] text-[#047857] border-emerald-200'
              }`}
            >
              {product.installRequired ? (
                <>
                  <Wrench className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                  Includes UK Fitting{product.fittingMinutes ? ` (~${product.fittingMinutes} mins)` : ''}
                </>
              ) : (
                <>
                  <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" /> Self-Install
                </>
              )}
            </span>
            <span
              className={`ml-auto text-xs font-semibold ${
                product.inStock ? 'text-[#047857]' : 'text-[#92400E]'
              }`}
            >
              {product.inStock ? 'In stock' : 'Enquire for availability'}
            </span>
          </div>

          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1220] leading-tight">
              {product.name}
            </h1>
            <p className="text-[#64748B] text-sm sm:text-base leading-relaxed mt-2.5">{product.summary}</p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-[#047857] bg-[#ECFDF5] border border-emerald-200 px-3.5 py-2.5 rounded-xl w-fit">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {product.certification} • {product.warrantyMonths}-Month Warranty
            </span>
          </div>

          {/* Package / Option Selection */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Select Package / Option
            </p>
            <div className="grid grid-cols-1 gap-2.5" role="group" aria-label="Product package options">
              {packages.map((pkg) => {
                const selected = selectedPkgId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`w-full min-h-[56px] text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-4 transition-all ${
                      selected
                        ? 'border-[#2563EB] bg-[#EFF6FF]/60 ring-1 ring-[#2563EB]'
                        : 'border-[#E2E8F0] hover:border-[#64748B] bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-[#0B1220]">{pkg.label}</div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">{pkg.recurringNote}</div>
                    </div>
                    <div className="font-display text-sm sm:text-base font-extrabold text-[#0B1220] tabular-nums shrink-0">
                      £{pkg.price.toFixed(2)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {product.features && product.features.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-[#1E293B]">
              {product.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Price & Recurring Summary */}
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-4">
            <div className="space-y-1.5 text-xs text-[#64748B]">
              <div className="flex justify-between gap-3">
                <span>One-time hardware &amp; selected option</span>
                <span className="font-semibold text-[#0B1220] tabular-nums text-right">£{activePkg.price.toFixed(2)} inc VAT</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Installation</span>
                <span className="font-medium text-[#0B1220] text-right">
                  {product.installRequired ? 'Included in selected fitting option' : 'Self-install (no fitting fee)'}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Subscription / recurring plan</span>
                <span className="font-medium text-[#0B1220] text-right">{activePkg.recurringNote}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-2">
                  {product.wasPrice && product.wasPrice > activePkg.price && (
                    <span className="text-base text-[#64748B] line-through tabular-nums">
                      £{product.wasPrice.toFixed(2)}
                    </span>
                  )}
                  <span className="font-display text-3xl font-extrabold text-[#0B1220] tabular-nums">
                    £{activePkg.price.toFixed(2)}
                  </span>
                  <span className="text-xs text-[#64748B]">inc VAT</span>
                </div>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  3 payments of <strong className="text-[#0B1220]">£{klarnaMonthly}</strong> option available •
                  Final total validated server-side
                </p>
              </div>

              {product.inStock ? (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm transition-colors"
                >
                  {product.installRequired ? 'Book Fitting / Quote' : 'Order / Request Quote'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#92400E] font-semibold text-sm inline-flex items-center gap-2 transition-colors"
                >
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                  Enquire About Availability
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Supporting Capabilities Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Lock, title: 'Anti-Theft Architecture', desc: 'Engineered to counter relay, key-cloning, and unauthorised movement.' },
          { icon: Radio, title: 'Covert Hardware', desc: 'Concealed automotive installation options and rugged asset pods.' },
          { icon: Cpu, title: 'Modern Vehicle Support', desc: 'Supports contemporary CAN-bus, hybrid, EV, and commercial platforms.' },
          { icon: Award, title: 'Bradford BD9 & UK Fitting', desc: 'Highfield Garage workshop or nationwide mobile engineer scheduling.' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-5 space-y-2">
              <Icon className="w-5 h-5 text-[#2563EB]" aria-hidden="true" />
              <h2 className="font-display font-bold text-sm text-[#0B1220]">{card.title}</h2>
              <p className="text-xs text-[#64748B] leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Accessible Tabbed Specifications */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
        <div
          role="tablist"
          aria-label="Product technical details"
          className="flex flex-wrap border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 pt-3 gap-2"
        >
          {[
            { key: 'specs' as const, label: 'Technical Specifications' },
            { key: 'box' as const, label: "What's in the Box" },
            { key: 'install' as const, label: 'Installation & Certification' },
            { key: 'faq' as const, label: 'Frequently Asked Questions' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`tab-${t.key}`}
              aria-selected={activeTab === t.key}
              aria-controls={`tabpanel-${t.key}`}
              onClick={() => setActiveTab(t.key)}
              className={`min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 transition-colors ${
                activeTab === t.key
                  ? 'border-[#2563EB] text-[#2563EB] bg-white'
                  : 'border-transparent text-[#64748B] hover:text-[#0B1220]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={`tabpanel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === 'specs' && (
            <dl className="divide-y divide-[#E2E8F0] text-sm">
              {[
                { label: 'Power / Battery', value: product.specs?.battery || 'Not specified' },
                { label: 'Waterproof / IP Rating', value: product.specs?.ipRating || 'Not specified' },
                { label: 'Cellular & GNSS Network', value: product.specs?.network || 'Not specified' },
                { label: 'Dimensions', value: product.specs?.dimensions || 'Not specified' },
                {
                  label: 'Compatible Vehicles',
                  value:
                    product.specs?.compatibleMakes && product.specs.compatibleMakes.length > 0
                      ? product.specs.compatibleMakes.join(', ')
                      : 'Not specified',
                },
              ].map((row) => (
                <div key={row.label} className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="font-semibold text-[#64748B]">{row.label}</dt>
                  <dd className="sm:col-span-2 text-[#0B1220]">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === 'box' && (
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#1E293B]">
              {(product.whatsInBox && product.whatsInBox.length > 0
                ? product.whatsInBox
                : ['VELTRACKERS Hardware Unit', 'Pre-Configured SIM / Harness Kit', 'UK Warranty Documentation']
              ).map((item) => (
                <div key={item} className="flex items-center gap-2.5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <Box className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                  <span className="font-medium">{item}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'install' && (
            <div className="p-6 space-y-3 text-sm text-[#64748B] leading-relaxed">
              <p>
                <strong className="text-[#0B1220]">Workshop &amp; Mobile Fitting:</strong> Qualified technicians
                fit approved systems at your selected address or at Highfield Garage, Bradford BD9 4JB.
              </p>
              <p>
                <strong className="text-[#0B1220]">Certification &amp; Warranty Safety:</strong> Installations
                follow non-invasive CAN-bus best practices, with certification issued upon completion.
              </p>
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="p-6 divide-y divide-[#E2E8F0] space-y-4 text-sm">
              <div>
                <h3 className="font-display font-bold text-[#0B1220]">
                  Will installation affect my manufacturer warranty?
                </h3>
                <p className="text-[#64748B] text-xs mt-1">
                  Professionally fitted systems integrate cleanly without cutting original factory wiring looms.
                </p>
              </div>
              <div className="pt-3">
                <h3 className="font-display font-bold text-[#0B1220]">
                  What happens when my vehicle goes for a service or valet?
                </h3>
                <p className="text-[#64748B] text-xs mt-1">
                  Service / Valet Mode allows technicians to move your vehicle without sharing your private PIN.
                </p>
              </div>
              <div className="pt-3">
                <h3 className="font-display font-bold text-[#0B1220]">How are package totals verified?</h3>
                <p className="text-[#64748B] text-xs mt-1">
                  All package and hardware prices are validated server-side against the selected product.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Purchase / Enquiry Action Bar */}
      <div
        role="region"
        aria-label="Quick order action"
        className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-white/95 backdrop-blur border-t border-[#E2E8F0] px-4 py-3 flex items-center justify-between gap-3"
      >
        <div>
          <div className="font-display text-lg font-extrabold text-[#0B1220] tabular-nums">
            £{activePkg.price.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#64748B] truncate max-w-[160px]">{activePkg.label}</div>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className={`min-h-[44px] px-5 rounded-xl text-xs font-semibold shrink-0 ${
            product.inStock
              ? 'bg-[#2563EB] text-white'
              : 'bg-amber-50 border border-amber-300 text-[#92400E]'
          }`}
        >
          {product.inStock ? (product.installRequired ? 'Book Fitting' : 'Order Now') : 'Enquire'}
        </button>
      </div>

      {/* Full-Screen Gallery Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} full-screen gallery`}
          className="fixed inset-0 z-50 bg-[#0B1220]/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxOpen(false);
              zoomTriggerRef.current?.focus();
            }
          }}
        >
          <div className="bg-white rounded-2xl border border-[#E2E8F0] max-w-4xl w-full p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-display font-bold text-sm text-[#0B1220] truncate">
                {product.name} ({activeIdx + 1}/{gallery.length})
              </span>
              <button
                ref={lightboxCloseRef}
                type="button"
                aria-label="Close full-screen gallery"
                onClick={() => {
                  setLightboxOpen(false);
                  zoomTriggerRef.current?.focus();
                }}
                className="w-10 h-10 rounded-xl border border-[#E2E8F0] flex items-center justify-center text-[#0B1220] hover:bg-[#F8FAFC]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] h-[60vh] flex items-center justify-center p-6">
              <img
                src={activeImg}
                alt={`${product.name} enlarged view ${activeIdx + 1}`}
                className="max-h-full max-w-full object-contain"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => setActiveIdx((prev) => (prev - 1 + gallery.length) % gallery.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center shadow-sm"
                  >
                    <ChevronLeft className="w-5 h-5 text-[#0B1220]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setActiveIdx((prev) => (prev + 1) % gallery.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center shadow-sm"
                  >
                    <ChevronRight className="w-5 h-5 text-[#0B1220]" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <QuoteOrderModal isOpen={modalOpen} onClose={() => setModalOpen(false)} product={modalProduct} />
    </div>
  );
}
