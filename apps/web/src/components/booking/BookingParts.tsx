'use client';

import { AlertCircle, Check, PackageCheck, ShieldCheck, Wrench } from 'lucide-react';
import { Product } from '@/lib/api';
import { ProductPackageOption } from '@/lib/packages';

export interface StepDefinition {
  number: number;
  title: string;
}

export function BookingProgressBar({
  steps,
  currentStep,
}: {
  steps: StepDefinition[];
  currentStep: number;
}) {
  const active = steps.find((s) => s.number === currentStep) || steps[0];

  return (
    <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 sm:px-6 py-3.5">
      {/* Mobile compact indicator */}
      <div className="flex sm:hidden items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#2563EB]">
          Step {currentStep} of {steps.length}
        </span>
        <span className="font-display font-bold text-[#0B1220] truncate">{active.title}</span>
      </div>

      {/* Desktop 6-stage indicator */}
      <ol
        aria-label="Booking progress"
        className="hidden sm:grid grid-cols-6 gap-2"
      >
        {steps.map((step) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;
          return (
            <li
              key={step.number}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex items-center gap-2 min-w-0"
            >
              <span
                className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 transition-colors ${
                  isCompleted
                    ? 'bg-[#047857] text-white'
                    : isCurrent
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : step.number}
              </span>
              <span
                className={`text-xs truncate ${
                  isCurrent
                    ? 'font-semibold text-[#0B1220]'
                    : isCompleted
                    ? 'font-medium text-[#047857]'
                    : 'text-[#64748B]'
                }`}
              >
                {step.title}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function BookingSummarySidebar({
  product,
  activePkg,
  isOutOfStock,
  slotDate,
  slotTime,
  postcode,
}: {
  product: Product;
  activePkg: ProductPackageOption;
  isOutOfStock: boolean;
  slotDate?: string;
  slotTime?: string;
  postcode?: string;
}) {
  const subtotal = Number((activePkg.price / 1.2).toFixed(2));
  const vat = Number((activePkg.price - subtotal).toFixed(2));

  return (
    <aside className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-5 space-y-4">
      <div className="flex items-start gap-3.5 pb-4 border-b border-[#E2E8F0]">
        <div className="w-16 h-16 rounded-xl bg-white border border-[#E2E8F0] p-1.5 flex items-center justify-center shrink-0">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="max-h-full max-w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            {product.brand}
          </span>
          <h3 className="font-display font-bold text-sm text-[#0B1220] leading-snug">
            {product.name}
          </h3>
          <p className="text-[11px] font-mono text-[#64748B] mt-0.5">{product.sku}</p>
        </div>
      </div>

      <div className="space-y-2 text-xs text-[#1E293B]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#64748B]">Pathway</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0B1220]">
            {product.installRequired ? (
              <>
                <Wrench className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" /> Fitted System
              </>
            ) : (
              <>
                <PackageCheck className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" /> Self-Install
              </>
            )}
          </span>
        </div>

        <div className="flex items-start justify-between gap-2">
          <span className="text-[#64748B]">Option</span>
          <span className="font-medium text-right text-[#0B1220]">{activePkg.label}</span>
        </div>

        <div className="flex items-start justify-between gap-2">
          <span className="text-[#64748B]">Recurring</span>
          <span className="font-medium text-right text-[#0B1220]">{activePkg.recurringNote}</span>
        </div>

        {product.installRequired && slotDate && (
          <div className="flex items-start justify-between gap-2">
            <span className="text-[#64748B]">Slot</span>
            <span className="font-mono font-medium text-right text-[#0B1220]">
              {slotDate} {slotTime || ''}
            </span>
          </div>
        )}

        {postcode && (
          <div className="flex items-start justify-between gap-2">
            <span className="text-[#64748B]">Postcode</span>
            <span className="font-mono font-medium text-[#0B1220] uppercase">{postcode}</span>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[#E2E8F0] space-y-1.5 text-xs">
        <div className="flex justify-between text-[#64748B]">
          <span>Subtotal (ex VAT)</span>
          <span className="tabular-nums">£{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-[#64748B]">
          <span>UK VAT (20%)</span>
          <span className="tabular-nums">£{vat.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-baseline pt-2 border-t border-[#E2E8F0]">
          <span className="font-semibold text-[#0B1220]">One-time total</span>
          <span className="font-display text-lg font-extrabold text-[#0B1220] tabular-nums">
            £{activePkg.price.toFixed(2)}
          </span>
        </div>
      </div>

      {isOutOfStock ? (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2 text-xs text-[#92400E]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>Currently unavailable for direct stock reservation — enquiry mode active.</span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 text-[11px] text-[#047857] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Authoritative price validated server-side</span>
        </div>
      )}
    </aside>
  );
}
