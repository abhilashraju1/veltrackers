'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Product } from '@/lib/api';

export function StockAdjustmentDialog({
  open,
  product,
  onClose,
  onConfirm,
}: {
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onConfirm: (productId: string, nextQtyOnHand: number) => Promise<void>;
}) {
  const [nextQty, setNextQty] = useState('0');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (open && product) {
      setNextQty(String(product.qtyOnHand ?? 0));
      setErrorMsg('');
    }
  }, [open, product]);

  if (!open || !product) return null;

  const currentQty = product.qtyOnHand ?? 0;
  const reserved = product.reservedQty ?? 0;
  const parsedNext = Number(nextQty);
  const validInt = Number.isInteger(parsedNext) && parsedNext >= 0;
  const violatesReservation = validInt && parsedNext < reserved;
  const resultingAvailable = validInt ? parsedNext - reserved : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validInt) {
      setErrorMsg('Quantity on hand must be a non-negative whole number.');
      return;
    }
    if (violatesReservation) {
      setErrorMsg(`Cannot set quantity on hand (${parsedNext}) below active reservations (${reserved}).`);
      return;
    }
    setBusy(true);
    try {
      await onConfirm(product.id, parsedNext);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to adjust stock.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Adjust Stock">
      <div className="fixed inset-0 bg-slate-900/40" onClick={() => !busy && onClose()} aria-hidden="true" />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl p-5 space-y-4 text-sm"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0B1220]">Safe Stock Adjustment</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {product.name} • <span className="font-mono">{product.sku}</span>
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close stock adjustment" className="p-1 text-slate-500 hover:bg-slate-100 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div>
            <div className="text-[11px] uppercase text-slate-500">On Hand</div>
            <div className="text-base font-semibold font-mono text-[#0B1220]">{currentQty}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase text-slate-500">Reserved</div>
            <div className="text-base font-semibold font-mono text-amber-800">{reserved}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase text-slate-500">Available</div>
            <div className="text-base font-semibold font-mono text-emerald-800">{currentQty - reserved}</div>
          </div>
        </div>

        <div>
          <label htmlFor="stock-next-qty" className="block text-xs font-medium text-slate-700 mb-1.5">
            New Quantity On Hand
          </label>
          <div className="flex items-center gap-2">
            <input
              id="stock-next-qty"
              type="number"
              value={nextQty}
              onChange={(e) => setNextQty(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-md font-mono"
            />
            {[-1, 1, 5, 10].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => setNextQty(String(Math.max(0, (Number(nextQty) || 0) + delta)))}
                className="px-2.5 py-2 rounded border border-slate-200 bg-slate-50 text-xs font-mono hover:bg-slate-100"
              >
                {delta > 0 ? `+${delta}` : delta}
              </button>
            ))}
          </div>
          {validInt && !violatesReservation && (
            <p className="text-xs text-slate-600 mt-1.5">
              Resulting available stock: <strong className="font-mono text-[#0B1220]">{resultingAvailable}</strong>
            </p>
          )}
        </div>

        {violatesReservation && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Reservation protection: quantity on hand cannot be reduced below {reserved} active reservation(s).
            </span>
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="px-3.5 py-2 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !validInt || violatesReservation}
            className="px-4 py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {busy ? 'Applying...' : 'Confirm Adjustment'}
          </button>
        </div>
      </form>
    </div>
  );
}
