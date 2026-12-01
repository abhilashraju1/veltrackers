'use client';

import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Product } from '@/lib/api';
import { QuoteOrderModal } from '@/components/QuoteOrderModal';

export function ProductOrderButton({ product }: { product: Product }) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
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
          Order Unavailable Product (Backorder)
        </button>
      )}
      <QuoteOrderModal isOpen={modalOpen} onClose={() => setModalOpen(false)} product={product} />
    </>
  );
}
