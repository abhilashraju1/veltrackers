'use client';

import Link from 'next/link';
import { ShieldCheck, Wrench, PackageCheck, AlertCircle, ArrowUpRight, Star } from 'lucide-react';
import { Product } from '@/lib/api';

interface ProductCardProps {
  product: Product;
  onOrderClick: (product: Product) => void;
}

export function ProductCard({ product, onOrderClick }: ProductCardProps) {
  const isApproved = product.certification.includes('Thatcham') || product.certification.includes('GlobalMetrics') || product.certification.includes('TASSA');
  const saving = product.wasPrice && product.wasPrice > product.sellPrice ? product.wasPrice - product.sellPrice : 0;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200 flex flex-col overflow-hidden">
      <Link href={`/products/${product.slug}`} className="relative block bg-gradient-to-b from-slate-50 to-white p-4 border-b border-slate-100">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
            {product.brand}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md ${
              product.installRequired
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            {product.installRequired ? (
              <>
                <Wrench className="w-3 h-3" /> UK Fitting Included
              </>
            ) : (
              <>
                <PackageCheck className="w-3 h-3" /> Self-Install
              </>
            )}
          </span>
        </div>

        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-36 object-contain mx-auto group-hover:scale-105 transition-transform duration-300"
        />

        {saving > 0 && (
          <span className="absolute bottom-2.5 left-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
            SAVE £{saving}
          </span>
        )}

        {isApproved && (
          <span className="absolute bottom-2.5 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white">
            APPROVED
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 mb-1">
            <span className="inline-flex items-center gap-1 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              {product.certification}
            </span>
            <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.9
            </span>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="font-bold text-slate-900 group-hover:text-blue-600 text-sm leading-snug block"
          >
            {product.name}
          </Link>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{product.summary}</p>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              {product.wasPrice && product.wasPrice > product.sellPrice && (
                <span className="text-xs text-slate-400 line-through mr-1.5">£{product.wasPrice}</span>
              )}
              <span className="text-xl font-extrabold text-slate-900 tabular-nums">£{product.sellPrice}</span>
              <span className="text-[11px] text-slate-500 ml-1">inc VAT</span>
            </div>
            <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded truncate max-w-[140px]">
              {product.subscriptionPlan}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {product.inStock ? (
              <button
                type="button"
                onClick={() => onOrderClick(product)}
                className="flex-1 py-2 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm"
              >
                Order / Get Quote
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOrderClick(product)}
                className="flex-1 py-2 px-3 rounded-xl bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 inline-flex items-center justify-center gap-1 shadow-sm"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                Order (Out of Stock)
              </button>
            )}
            <Link
              href={`/products/${product.slug}`}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              title="View full specs"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
