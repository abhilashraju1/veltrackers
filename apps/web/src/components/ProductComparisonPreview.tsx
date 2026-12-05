'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { GitCompareArrows, X } from 'lucide-react';
import { Product } from '@/lib/api';

interface ComparisonRow {
  label: string;
  getValue: (p: Product) => string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  { label: 'Brand', getValue: (p) => p.brand || 'Not specified' },
  { label: 'Category', getValue: (p) => p.category || 'Not specified' },
  { label: 'Price (inc VAT)', getValue: (p) => `£${p.sellPrice.toFixed(2)}` },
  {
    label: 'Installation',
    getValue: (p) =>
      p.installRequired
        ? `Professionally Fitted${p.fittingMinutes ? ` (${p.fittingMinutes} mins)` : ''}`
        : 'Self-Install',
  },
  { label: 'Certification', getValue: (p) => p.certification || 'Not specified' },
  { label: 'Subscription Plan', getValue: (p) => p.subscriptionPlan || 'Not specified' },
  {
    label: 'Warranty',
    getValue: (p) => (p.warrantyMonths ? `${p.warrantyMonths} months` : 'Not specified'),
  },
  { label: 'Availability', getValue: (p) => (p.inStock ? 'In stock' : 'Enquire') },
  { label: 'Power / Battery', getValue: (p) => p.specs?.battery || 'Not specified' },
  { label: 'IP Rating', getValue: (p) => p.specs?.ipRating || 'Not specified' },
  { label: 'Network', getValue: (p) => p.specs?.network || 'Not specified' },
  { label: 'Dimensions', getValue: (p) => p.specs?.dimensions || 'Not specified' },
  {
    label: 'Compatible Makes',
    getValue: (p) =>
      p.specs?.compatibleMakes && p.specs.compatibleMakes.length > 0
        ? p.specs.compatibleMakes.join(', ')
        : 'Not specified',
  },
];

export function ComparisonTray({
  items,
  onRemove,
  onClear,
  onOpenModal,
}: {
  items: Product[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpenModal: () => void;
}) {
  if (items.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Product comparison tray"
      className="fixed bottom-4 left-4 right-4 z-30 max-w-5xl mx-auto bg-white border border-[#E2E8F0] rounded-2xl shadow-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] px-2.5 py-1 rounded-lg">
          <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
          Compare Preview ({items.length}/3)
        </span>
        {items.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1220] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1.5 rounded-lg max-w-[200px]"
          >
            <span className="truncate">{item.name}</span>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.name} from comparison`}
              className="text-[#64748B] hover:text-[#B91C1C]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onClear}
          className="min-h-[40px] px-3.5 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#64748B] hover:text-[#0B1220]"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onOpenModal}
          disabled={items.length < 2}
          className="min-h-[40px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Compare Selected ({items.length})
        </button>
      </div>
    </div>
  );
}

export function ComparisonModal({
  isOpen,
  items,
  onClose,
  onRemove,
}: {
  isOpen: boolean;
  items: Product[];
  onClose: () => void;
  onRemove: (id: string) => void;
}) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || items.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="comparison-modal-title"
      className="fixed inset-0 z-50 bg-[#0B1220]/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4 bg-[#F8FAFC]">
          <div>
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
              Isolated Preview (DEC-09 Pending)
            </span>
            <h2 id="comparison-modal-title" className="font-display text-lg font-bold text-[#0B1220]">
              Side-by-side hardware comparison
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="w-10 h-10 rounded-xl border border-[#E2E8F0] bg-white flex items-center justify-center text-[#0B1220] hover:bg-[#F1F5F9]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-auto p-6">
          <table className="w-full min-w-[600px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0]">
                <th className="py-3 pr-4 text-xs font-semibold uppercase tracking-wider text-[#64748B] w-44 align-top">
                  Specification
                </th>
                {items.map((p) => (
                  <th key={p.id} className="py-3 px-4 align-top min-w-[180px]">
                    <div className="space-y-2.5">
                      <div className="h-24 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-2 flex items-center justify-center">
                        <img src={p.imageUrl} alt={p.name} className="max-h-full max-w-full object-contain" />
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${p.slug}`}
                          onClick={onClose}
                          className="font-display font-bold text-sm text-[#0B1220] hover:text-[#2563EB]"
                        >
                          {p.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => onRemove(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="text-[#64748B] hover:text-[#B91C1C] shrink-0"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs sm:text-sm">
              {COMPARISON_ROWS.map((row) => {
                const values = items.map((p) => row.getValue(p));
                const differs = new Set(values).size > 1;
                return (
                  <tr key={row.label} className={differs ? 'bg-[#EFF6FF]/40' : 'bg-white'}>
                    <th scope="row" className="py-3 pr-4 font-semibold text-[#0B1220] align-top">
                      <span>{row.label}</span>
                      {differs && (
                        <span className="ml-2 inline-block text-[10px] font-semibold text-[#2563EB] bg-[#EFF6FF] px-1.5 py-0.5 rounded">
                          Differs
                        </span>
                      )}
                    </th>
                    {values.map((val, idx) => (
                      <td key={`${row.label}-${items[idx].id}`} className="py-3 px-4 text-[#1E293B] align-top">
                        {val}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
