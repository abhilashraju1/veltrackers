'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageSquareHeart,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { resolveAndScrubCustomerToken } from '@/lib/customerToken';

interface InvoiceDetail {
  id: string;
  booking_id?: string;
  quote_id?: string;
  customer_name: string;
  customer_email?: string;
  product_name: string;
  vehicle_reg?: string;
  subtotal: number;
  vat: number;
  total: number;
  status: string;
  issued_at: string;
}

export default function InvoiceDetailPage() {
  const params = useParams<{ id: string }>();
  const invoiceId = params?.id || '';

  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [tokenParam, setTokenParam] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!invoiceId) return;
    setLoading(true);
    setError('');
    const tok = resolveAndScrubCustomerToken(`invoice_${invoiceId}`);
    setTokenParam(tok);
    const query = tok ? `?token=${encodeURIComponent(tok)}` : '';

    apiFetch<InvoiceDetail>(`/invoices/${encodeURIComponent(invoiceId)}${query}`)
      .then((res) => setInvoice(res))
      .catch((err: any) =>
        setError(err?.message || 'Invoice not found or customer access token required.'),
      )
      .finally(() => setLoading(false));
  }, [invoiceId]);

  const isPaid = invoice?.status === 'PAID';

  return (
    <div className="min-h-screen bg-[#F8FAFC] print:bg-white py-10 print:py-0 px-4 sm:px-6 print:px-0">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#2563EB] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Veltrackers
          </Link>

          {invoice && (
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1220] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <Printer className="w-4 h-4" aria-hidden="true" /> Print / Browser Save PDF
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#E2E8F0] print:border-0 print:rounded-none shadow-xs print:shadow-none p-6 sm:p-10">
          {loading ? (
            <div className="text-center text-sm text-[#64748B] py-12">Loading VAT invoice...</div>
          ) : error || !invoice ? (
            <div role="alert" className="text-center py-10 space-y-3">
              <AlertCircle className="w-8 h-8 text-[#B91C1C] mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-[#B91C1C]">
                {error || 'Invoice not found'}
              </p>
              <p className="text-xs text-[#64748B]">
                Invoice records require an authorized customer access link or staff session.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E2E8F0] pb-6">
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-[#0B1220] tracking-tight">
                    VELTRACKERS
                  </h1>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    InvisiTrack UK Ltd • Highfield Garage, Frizinghall Road
                    <br />
                    Bradford, West Yorkshire, BD9 4JB • United Kingdom
                    <br />
                    UK VAT Reg: GB 418 9204 71
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B] block">
                    VAT Invoice
                  </span>
                  <div className="text-lg sm:text-xl font-bold text-[#0B1220] font-mono mt-0.5">
                    {invoice.id}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      isPaid
                        ? 'bg-[#ECFDF5] text-[#047857] border-emerald-200'
                        : 'bg-amber-50 text-[#92400E] border-amber-200'
                    }`}
                  >
                    {isPaid ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {invoice.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="rounded-xl bg-[#F8FAFC] print:bg-white border border-[#E2E8F0] p-4">
                  <span className="text-xs uppercase font-semibold text-[#64748B] block mb-1">
                    Billed To
                  </span>
                  <div className="font-bold text-[#0B1220]">{invoice.customer_name}</div>
                  {invoice.customer_email && (
                    <div className="text-[#64748B] text-xs mt-0.5">{invoice.customer_email}</div>
                  )}
                  {invoice.vehicle_reg && (
                    <div className="text-[#1E293B] text-xs mt-1.5">
                      Vehicle Reg:{' '}
                      <span className="font-mono font-semibold uppercase">{invoice.vehicle_reg}</span>
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-[#F8FAFC] print:bg-white border border-[#E2E8F0] p-4 sm:text-right space-y-1.5 text-xs sm:text-sm">
                  <div>
                    <span className="text-[#64748B]">Issued Date: </span>
                    <span className="font-medium text-[#0B1220]">
                      {new Date(invoice.issued_at).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                  {invoice.booking_id && (
                    <div>
                      <span className="text-[#64748B]">Booking Ref: </span>
                      <span className="font-mono font-medium text-[#0B1220]">{invoice.booking_id}</span>
                    </div>
                  )}
                  {invoice.quote_id && (
                    <div>
                      <span className="text-[#64748B]">Quote Ref: </span>
                      <span className="font-mono font-medium text-[#0B1220]">{invoice.quote_id}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-t border-b border-[#E2E8F0]">
                  <thead>
                    <tr className="text-left text-xs uppercase text-[#64748B] border-b border-[#E2E8F0]">
                      <th className="py-3 pr-4">Description</th>
                      <th className="py-3 px-2 text-right">Qty</th>
                      <th className="py-3 pl-4 text-right">Net (GBP)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-4 pr-4 font-medium text-[#0B1220]">{invoice.product_name}</td>
                      <td className="py-4 px-2 text-right text-[#64748B] tabular-nums">1</td>
                      <td className="py-4 pl-4 text-right font-semibold text-[#0B1220] tabular-nums">
                        £{Number(invoice.subtotal).toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="w-full sm:w-72 space-y-2 text-sm">
                  <div className="flex justify-between text-[#64748B]">
                    <span>Subtotal (ex VAT)</span>
                    <span className="tabular-nums">£{Number(invoice.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>UK VAT (20%)</span>
                    <span className="tabular-nums">£{Number(invoice.vat).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-[#0B1220] text-lg pt-2.5 border-t border-[#E2E8F0]">
                    <span>{isPaid ? 'Total Paid' : 'Total Due'}</span>
                    <span className="font-display tabular-nums">£{Number(invoice.total).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                  Historical invoice amounts preserved from authoritative server record.
                </span>

                {invoice.booking_id && (
                  <Link
                    href={`/feedback/${invoice.booking_id}${tokenParam ? `?token=${encodeURIComponent(tokenParam)}` : ''}`}
                    className="print:hidden min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs font-semibold text-[#0B1220]"
                  >
                    <MessageSquareHeart className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                    Share Feedback
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
