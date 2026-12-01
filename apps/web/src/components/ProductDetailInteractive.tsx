'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ShieldCheck,
  Wrench,
  PackageCheck,
  AlertCircle,
  Star,
  Lock,
  Radio,
  Cpu,
  Award,
  Box,
} from 'lucide-react';
import { Product } from '@/lib/api';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';

export function ProductDetailInteractive({ product }: { product: Product }) {
  const gallery = product.images && product.images.length > 0 ? product.images : [product.imageUrl];
  const [activeImg, setActiveImg] = useState(gallery[0]);
  const [activeTab, setActiveTab] = useState<'specs' | 'box' | 'install' | 'faq'>('specs');
  const [modalOpen, setModalOpen] = useState(false);

  const isStandaloneGhost =
    product.slug === 'ghost-immobiliser' ||
    product.slug === 'autowatch-ghost-3-can-fd-immobiliser' ||
    product.slug === 'autowatch-ghost-ii-immobiliser-installed';

  const isPreBundled =
    product.slug.includes('bundle') || product.slug.includes('package');

  const packages = isStandaloneGhost
    ? [
        { id: 'std', label: 'Standalone Unit (Mobile Fitted)', price: product.sellPrice, note: 'No monthly fee' },
        { id: 's7', label: 'Add Thatcham S7 Tracker Bundle', price: product.sellPrice + 100, note: 'Save £149 • Insurer S7' },
        { id: 's5', label: 'Add Thatcham S5+ Tracker Bundle', price: product.sellPrice + 200, note: 'Ultimate Relay Defence' },
      ]
    : isPreBundled
    ? [
        { id: 'std', label: 'Complete Bundle (UK Mobile Fitting Included)', price: product.sellPrice, note: product.subscriptionPlan },
      ]
    : product.installRequired
    ? [
        { id: 'std', label: 'Hardware + UK Mobile Fitting', price: product.sellPrice, note: product.subscriptionPlan },
        { id: '3yr', label: 'Hardware + Fitting + 3-Yr Monitoring', price: product.sellPrice + 249, note: 'Best Value 36 Months' },
      ]
    : [
        { id: 'std', label: 'Hardware Only (Self-Install)', price: product.sellPrice, note: product.subscriptionPlan },
        { id: 'sim90', label: 'Hardware + 90-Day Roaming Credit', price: product.sellPrice + 35, note: 'Ready out of the box' },
      ];

  const [selectedPkgId, setSelectedPkgId] = useState(packages[0].id);
  const activePkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const saving = product.wasPrice && product.wasPrice > activePkg.price ? product.wasPrice - activePkg.price : 0;
  const klarnaMonthly = (activePkg.price / 3).toFixed(2);

  const modalProduct: Product = {
    ...product,
    name: activePkg.id === 'std' ? product.name : `${product.name} — ${activePkg.label}`,
    sellPrice: activePkg.price,
  };

  return (
    <div className="space-y-10">
      {/* Ring / Apple-Style Product Configurator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm items-start">
        {/* Left: Sticky Multi-Image Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
          <div className="relative bg-slate-50 rounded-2xl border border-slate-100 p-6 flex items-center justify-center h-80 sm:h-96 overflow-hidden">
            <img
              src={activeImg}
              alt={product.name}
              className="max-h-full max-w-full object-contain transition-all duration-200"
            />
            {saving > 0 && (
              <span className="absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full bg-rose-600 text-white shadow-sm">
                SAVE £{saving}
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImg(img)}
                  className={`rounded-xl border p-2 bg-slate-50 h-20 flex items-center justify-center transition-all ${
                    activeImg === img
                      ? 'border-blue-600 ring-2 ring-blue-100 bg-white'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} className="max-h-full max-w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Configurator, Finance Split & What's in the Box */}
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/products?brand=${encodeURIComponent(product.brand)}`}
                className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold uppercase hover:bg-blue-100"
              >
                {product.brand}
              </Link>
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-mono">
                {product.sku}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                  product.installRequired
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {product.installRequired ? (
                  <>
                    <Wrench className="w-3.5 h-3.5" /> Includes UK Fitting ({product.fittingMinutes} mins)
                  </>
                ) : (
                  <>
                    <PackageCheck className="w-3.5 h-3.5" /> Self-Install
                  </>
                )}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> 4.9 (48 reviews)
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed mt-2">{product.summary}</p>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl w-fit">
            <ShieldCheck className="w-4 h-4" />
            {product.certification} • {product.warrantyMonths}-Month Warranty
          </div>

          {/* Step 1: Package / Option */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Package / Option
            </div>
            <div className="grid grid-cols-1 gap-2">
              {packages.map((pkg) => {
                const selected = selectedPkgId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border flex items-center justify-between transition-all ${
                      selected
                        ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{pkg.label}</div>
                      <div className="text-[11px] text-slate-500">{pkg.note}</div>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">£{pkg.price.toFixed(2)}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700">
            {product.features.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-2">
                {product.wasPrice && product.wasPrice > activePkg.price && (
                  <span className="text-base text-slate-400 line-through">
                    £{product.wasPrice.toFixed(2)}
                  </span>
                )}
                <span className="text-3xl font-extrabold text-slate-900">
                  £{activePkg.price.toFixed(2)}
                </span>
                <span className="text-xs text-slate-500">inc VAT</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Or 3 interest-free payments of <strong className="text-slate-700">£{klarnaMonthly}</strong> with Klarna / Clearpay
              </div>
            </div>

            {product.inStock ? (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 shadow-sm"
              >
                Order / Request Quote
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="px-6 py-3 rounded-xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600 inline-flex items-center gap-2 shadow-sm"
              >
                <AlertCircle className="w-4 h-4" />
                Order Unavailable Product
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4-Card Key Protections Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Lock, title: 'Relay & Key Cloning Block', desc: 'Stops keyless relay attacks & OBD key programming cold.' },
          { icon: Radio, title: 'Stealth Operation', desc: 'Zero RF emissions on CAN-bus immobilisers; covert 4G SVR.' },
          { icon: Cpu, title: 'CAN-FD & Modern EVs', desc: 'Supports latest Range Rover, BMW, Mercedes, Tesla & Porsche.' },
          { icon: Award, title: '3-Day Mobile SLA', desc: 'Fitted at your home, workplace, or Highfield Garage BD9.' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-1.5">
              <Icon className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-sm text-slate-900">{card.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Tabbed Details: Specs / What's in the Box / Installation / FAQs */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50 px-4 pt-3 gap-2">
          {[
            { key: 'specs' as const, label: 'Technical Specifications' },
            { key: 'box' as const, label: "What's in the Box" },
            { key: 'install' as const, label: 'Installation & TASSA / Insurer Info' },
            { key: 'faq' as const, label: 'Frequently Asked Questions' },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 transition-colors ${
                activeTab === t.key
                  ? 'border-blue-600 text-blue-600 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'specs' && product.specs && (
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="font-semibold text-slate-500">Power / Battery</dt>
              <dd className="sm:col-span-2 text-slate-900">{product.specs.battery}</dd>
            </div>
            <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="font-semibold text-slate-500">Waterproof / IP Rating</dt>
              <dd className="sm:col-span-2 text-slate-900">{product.specs.ipRating}</dd>
            </div>
            <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="font-semibold text-slate-500">Cellular &amp; GNSS Network</dt>
              <dd className="sm:col-span-2 text-slate-900">{product.specs.network}</dd>
            </div>
            <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="font-semibold text-slate-500">Dimensions</dt>
              <dd className="sm:col-span-2 text-slate-900">{product.specs.dimensions}</dd>
            </div>
            <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="font-semibold text-slate-500">Compatible Vehicles</dt>
              <dd className="sm:col-span-2 text-slate-900">
                {product.specs.compatibleMakes.join(', ')}
              </dd>
            </div>
          </dl>
        )}

        {activeTab === 'box' && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
            {(product.whatsInBox && product.whatsInBox.length > 0
              ? product.whatsInBox
              : ['VELTRACKERS Hardware Unit', 'Pre-Configured SIM / Harness Kit', 'UK Warranty Card']
            ).map((item) => (
              <div key={item} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <Box className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="font-medium">{item}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'install' && (
          <div className="p-6 space-y-3 text-sm text-slate-600 leading-relaxed">
            <p>
              <strong className="text-slate-900">3-Day Mobile Fitting SLA:</strong> Once your quote is
              confirmed, our TASSA-registered &amp; CAN-PHANTOM authorised engineers fit at your home,
              workplace, dealership, or Highfield Garage (Bradford BD9 4JB).
            </p>
            <p>
              <strong className="text-slate-900">Certificates &amp; Warranty Safety:</strong> No factory
              wiring looms are cut on CAN-bus installations. Official TASSA / Thatcham / GlobalMetrics
              certificates are issued immediately upon sign-off.
            </p>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="p-6 divide-y divide-slate-100 space-y-4 text-sm">
            <div>
              <h4 className="font-bold text-slate-900">Will this void my manufacturer warranty?</h4>
              <p className="text-slate-600 text-xs mt-1">
                No. CAN-bus immobilisers and Thatcham S5/S7 trackers integrate cleanly without cutting
                original wiring looms and are fully reversible.
              </p>
            </div>
            <div className="pt-3">
              <h4 className="font-bold text-slate-900">What happens when my car goes for a service or valet?</h4>
              <p className="text-slate-600 text-xs mt-1">
                Use Service / Valet Mode via your smartphone app or button sequence so mechanics can move the
                vehicle without knowing your private PIN.
              </p>
            </div>
            <div className="pt-3">
              <h4 className="font-bold text-slate-900">Can I spread the cost?</h4>
              <p className="text-slate-600 text-xs mt-1">
                Yes—every VELTRACKERS quote includes a Stripe payment link supporting Cards, Klarna,
                Clearpay, and Pay by Bank.
              </p>
            </div>
          </div>
        )}
      </div>

      <QuoteOrderModal isOpen={modalOpen} onClose={() => setModalOpen(false)} product={modalProduct} />
    </div>
  );
}
