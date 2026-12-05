'use client';

import Link from 'next/link';
import { ArrowUpRight, PackageCheck, ShieldCheck, Wrench } from 'lucide-react';
import { Product } from '@/lib/api';

export function HomepageProductCard({
  product,
  onOrderClick,
}: {
  product: Product;
  onOrderClick: (product: Product) => void;
}) {
  const hasSaving = typeof product.wasPrice === 'number' && product.wasPrice > product.sellPrice;

  return (
    <article className="group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#2563EB]/60 hover:shadow-md transition-all flex flex-col overflow-hidden">
      <Link
        href={`/products/${product.slug}`}
        className="block bg-[#F8FAFC] p-5 border-b border-[#E2E8F0] relative"
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB] bg-[#EFF6FF] px-2.5 py-0.5 rounded-md">
            {product.brand}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
              product.installRequired
                ? 'bg-white text-[#0B1220] border-[#E2E8F0]'
                : 'bg-[#ECFDF5] text-[#047857] border-emerald-200'
            }`}
          >
            {product.installRequired ? (
              <>
                <Wrench className="w-3 h-3 text-[#2563EB]" aria-hidden="true" /> Fitted
              </>
            ) : (
              <>
                <PackageCheck className="w-3 h-3" aria-hidden="true" /> Self-Install
              </>
            )}
          </span>
        </div>

        <div className="h-44 flex items-center justify-center bg-white rounded-xl p-3 border border-[#E2E8F0]/70">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1 font-medium truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-[#047857] shrink-0" aria-hidden="true" />
              {product.certification}
            </span>
            <span className="font-mono text-[11px] text-[#64748B] shrink-0">{product.sku}</span>
          </div>

          <h3 className="font-display font-bold text-base text-[#0B1220] leading-snug">
            <Link href={`/products/${product.slug}`} className="hover:text-[#2563EB] transition-colors">
              {product.name}
            </Link>
          </h3>

          <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">{product.summary}</p>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <span className="font-display text-xl font-bold text-[#0B1220] tabular-nums">
                £{product.sellPrice}
              </span>
              {hasSaving && (
                <span className="ml-2 text-xs text-[#64748B] line-through tabular-nums">
                  £{product.wasPrice}
                </span>
              )}
              <span className="block text-[11px] text-[#64748B] mt-0.5">
                {product.installRequired ? 'Professional fitting available' : 'Ready for dispatch'}
              </span>
            </div>

            <span
              className={`text-xs font-semibold ${
                product.inStock ? 'text-[#047857]' : 'text-[#92400E]'
              }`}
            >
              {product.inStock ? 'In stock' : 'Enquire'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="min-h-[44px] inline-flex items-center justify-center gap-1 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0B1220] transition-colors"
            >
              Details <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => onOrderClick(product)}
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-semibold text-white transition-colors"
            >
              {product.inStock ? (product.installRequired ? 'Book Fitting' : 'Order Now') : 'Enquire'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
