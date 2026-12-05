'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Info,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { resolveAndScrubCustomerToken } from '@/lib/customerToken';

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
  const [tokenParam, setTokenParam] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!quoteId) return;
    setLoading(true);
    setError('');
    const tok = resolveAndScrubCustomerToken(`quote_${quoteId}`);
    setTokenParam(tok || null);
    const query = tok ? `?token=${encodeURIComponent(tok)}` : '';

    apiFetch<QuoteDetail>(`/quotes/${encodeURIComponent(quoteId)}${query}`)
      .then((res) => {
        setQuote(res);
      })
      .catch((err: any) => {
        setError(err?.message || 'Quotation not found or customer access token required.');
      })
      .finally(() => setLoading(false));
  }, [quoteId]);

  const invoiceId = quote?.invoiceId || null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#2563EB] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Veltrackers Catalogue
        </Link>

        <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#2563EB] font-semibold">
                Veltrackers Quotation
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0B1220] font-mono mt-0.5">
                {quoteId}
              </h1>
            </div>
            {quote && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  quote.status === 'PAID'
                    ? 'bg-[#ECFDF5] text-[#047857] border-emerald-200'
                    : 'bg-[#EFF6FF] text-[#2563EB] border-blue-200'
                }`}
              >
                {quote.status}
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-[#64748B]">Loading quotation...</div>
          ) : error && !quote ? (
            <div role="alert" className="p-8 text-center space-y-3">
              <AlertCircle className="w-8 h-8 text-[#B91C1C] mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-[#B91C1C]">{error}</p>
              <p className="text-xs text-[#64748B]">
                Quotation details require a valid customer access link or authenticated staff session.
              </p>
            </div>
          ) : quote ? (
            <div className="p-6 space-y-6">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <dt className="text-xs text-[#64748B]">Customer</dt>
                  <dd className="font-semibold text-[#0B1220] mt-0.5">{quote.customer_name}</dd>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <dt className="text-xs text-[#64748B]">Vehicle Registration</dt>
                  <dd className="font-mono font-semibold text-[#0B1220] uppercase mt-0.5">
                    {quote.vehicle_reg || 'TBC'}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 sm:col-span-2">
                  <dt className="text-xs text-[#64748B]">Product / Selected Package</dt>
                  <dd className="font-semibold text-[#0B1220] mt-0.5">{quote.product_name}</dd>
                </div>
              </dl>

              <div className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] p-5 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#64748B]">
                  <span>Subtotal (ex VAT)</span>
                  <span className="tabular-nums">£{Number(quote.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>UK VAT (20%)</span>
                  <span className="tabular-nums">£{Number(quote.vat).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-baseline font-bold text-[#0B1220] text-base pt-2.5 border-t border-[#E2E8F0]">
                  <span>Total Quoted</span>
                  <span className="font-display text-xl tabular-nums">£{Number(quote.total).toFixed(2)}</span>
                </div>
              </div>

              {quote.status === 'PAID' || invoiceId ? (
                <div className="p-4 rounded-2xl bg-[#ECFDF5] border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <div className="font-semibold text-[#0B1220] text-sm">
                        {quote.status === 'PAID' ? 'Payment Confirmed' : 'Invoice Issued'}
                      </div>
                      <div className="text-xs text-[#047857] mt-0.5">
                        VAT invoice <span className="font-mono">{invoiceId}</span> is available to view.
                      </div>
                    </div>
                  </div>
                  {invoiceId && (
                    <Link
                      href={`/invoice/${invoiceId}${tokenParam ? `?token=${encodeURIComponent(tokenParam)}` : ''}`}
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#047857] text-white text-xs font-semibold hover:bg-emerald-800 shrink-0"
                    >
                      <FileText className="w-4 h-4" aria-hidden="true" /> View Invoice
                    </Link>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3">
                  <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1E293B]">
                    <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Online card checkout is pending Stripe activation (DEC-05). To proceed with this quotation
                      or arrange payment with our team, contact our Bradford BD9 specialists.
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href="tel:+447845991999"
                      className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      Call 07845 991999
                    </a>
                    <Link
                      href="/track"
                      className="min-h-[44px] px-4 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-xs font-semibold text-[#0B1220] inline-flex items-center"
                    >
                      Track Booking Status
                    </Link>
                  </div>
                </div>
              )}

              <p className="text-xs text-[#64748B] flex items-center justify-center gap-1.5 pt-1">
                <ShieldCheck className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                Authoritative quotation figures verified server-side.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
