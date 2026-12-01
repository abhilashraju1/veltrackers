'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { CheckCircle2, CreditCard, FileText, ArrowLeft, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface QuoteDetail {
  id: string;
  customer_name: string;
  channel: string;
  contact_target: string;
  vehicle_reg: string;
  product_name: string;
  subtotal: number;
  vat: number;
  total: number;
  status: string;
  pay_link?: string;
  invoiceId?: string | null;
}

export default function QuoteDetailPage() {
  const params = useParams<{ id: string }>();
  const quoteId = params?.id || '';

  const [quote, setQuote] = useState<QuoteDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState<'CARD' | 'BANK_TRANSFER' | 'PAYMENT_LINK'>('CARD');
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!quoteId) return;
    setLoading(true);
    apiFetch<QuoteDetail>(`/quotes/${encodeURIComponent(quoteId)}`)
      .then((res) => {
        setQuote(res);
        if (res.invoiceId) setInvoiceId(res.invoiceId);
      })
      .catch((err: any) => setError(err.message || 'Quotation not found'))
      .finally(() => setLoading(false));
  }, [quoteId]);

  const handleConfirmPayment = async () => {
    if (!quote) return;
    setPaying(true);
    setError('');
    try {
      const res = await apiFetch<{ paid: boolean; quoteId: string; invoiceId: string }>('/payments/confirm', {
        method: 'POST',
        body: JSON.stringify({ quoteId: quote.id, method }),
      });
      setInvoiceId(res.invoiceId);
      setQuote({ ...quote, status: 'PAID' });
    } catch (err: any) {
      setError(err.message || 'Payment confirmation failed');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link href="/products" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-600">
          <ArrowLeft className="w-4 h-4" /> Back to VELTRACKERS Store
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-blue-300 font-semibold">VELTRACKERS Quotation</span>
              <h1 className="text-xl font-bold mt-0.5">{quoteId}</h1>
            </div>
            {quote && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  quote.status === 'PAID'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    : 'bg-blue-500/20 text-blue-200 border border-blue-400/30'
                }`}
              >
                {quote.status}
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading quotation...</div>
          ) : error && !quote ? (
            <div className="p-8 text-center text-sm text-red-600">{error}</div>
          ) : quote ? (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Customer</span>
                  <span className="font-semibold text-slate-900">{quote.customer_name}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Vehicle Registration</span>
                  <span className="font-semibold text-slate-900 uppercase">{quote.vehicle_reg || 'TBD'}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Product / Package</span>
                  <span className="font-semibold text-slate-900">{quote.product_name}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Channel</span>
                  <span className="font-semibold text-slate-900">{quote.channel}</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal (ex VAT)</span>
                  <span>£{Number(quote.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>UK VAT (20%)</span>
                  <span>£{Number(quote.vat).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 text-base pt-2 border-t border-slate-200">
                  <span>Total Payable</span>
                  <span>£{Number(quote.total).toFixed(2)}</span>
                </div>
              </div>

              {quote.status === 'PAID' || invoiceId ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold text-emerald-900 text-sm">Payment Confirmed</div>
                      <div className="text-xs text-emerald-700">
                        Your VAT invoice {invoiceId || ''} is ready to view or print.
                      </div>
                    </div>
                  </div>
                  {invoiceId && (
                    <Link
                      href={`/invoice/${invoiceId}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shrink-0"
                    >
                      <FileText className="w-4 h-4" /> View Invoice
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">Payment Method</label>
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      <option value="CARD">Debit / Credit Card</option>
                      <option value="PAYMENT_LINK">Instant Payment Link</option>
                      <option value="BANK_TRANSFER">UK Faster Payments / Bank Transfer</option>
                    </select>
                  </div>
                  {error && <p className="text-xs text-red-600">{error}</p>}
                  <button
                    type="button"
                    onClick={handleConfirmPayment}
                    disabled={paying}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50"
                  >
                    <CreditCard className="w-4 h-4" />
                    {paying ? 'Confirming Payment...' : `Pay £${Number(quote.total).toFixed(2)} & Generate Invoice`}
                  </button>
                  <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    Thatcham-approved installation &amp; VAT invoice issued immediately on payment.
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
