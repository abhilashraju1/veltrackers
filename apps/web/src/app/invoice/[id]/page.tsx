'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Printer, ArrowLeft, CheckCircle2, MessageSquareHeart } from 'lucide-react';
import { apiFetch } from '@/lib/api';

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!invoiceId) return;
    setLoading(true);
    apiFetch<InvoiceDetail>(`/invoices/${encodeURIComponent(invoiceId)}`)
      .then((res) => setInvoice(res))
      .catch((err: any) => setError(err.message || 'Invoice not found'))
      .finally(() => setLoading(false));
  }, [invoiceId]);

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <Link href="/products" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-blue-600">
            <ArrowLeft className="w-4 h-4" /> Back to VELTRACKERS
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          {loading ? (
            <div className="text-center text-sm text-slate-500 py-8">Loading VAT invoice...</div>
          ) : error || !invoice ? (
            <div className="text-center text-sm text-red-600 py-8">{error || 'Invoice not found'}</div>
          ) : (
            <div className="space-y-8">
              <div className="flex items-start justify-between border-b border-slate-200 pb-6">
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">VELTRACKERS</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Thatcham-Approved Vehicle Security &amp; Fleet Telematics<br />
                    Bradford, West Yorkshire, BD9 4JB · UK<br />
                    UK VAT Reg: GB 418 9204 71
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">VAT Invoice</span>
                  <div className="text-lg sm:text-xl font-bold text-slate-900 font-mono whitespace-nowrap">{invoice.id}</div>
                  <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {invoice.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="text-xs uppercase font-semibold text-slate-400 block mb-1">Billed To</span>
                  <div className="font-bold text-slate-900">{invoice.customer_name}</div>
                  {invoice.customer_email && <div className="text-slate-600">{invoice.customer_email}</div>}
                  {invoice.vehicle_reg && (
                    <div className="text-slate-600 mt-1">
                      Vehicle Reg: <span className="font-mono font-semibold uppercase whitespace-nowrap">{invoice.vehicle_reg}</span>
                    </div>
                  )}
                </div>
                <div className="text-right space-y-1">
                  <div>
                    <span className="text-xs text-slate-500">Issued: </span>
                    <span className="font-medium text-slate-900">
                      {new Date(invoice.issued_at).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                  {invoice.booking_id && (
                    <div>
                      <span className="text-xs text-slate-500">Booking Ref: </span>
                      <span className="font-mono font-medium text-slate-900">{invoice.booking_id}</span>
                    </div>
                  )}
                  {invoice.quote_id && (
                    <div>
                      <span className="text-xs text-slate-500">Quote Ref: </span>
                      <span className="font-mono font-medium text-slate-900">{invoice.quote_id}</span>
                    </div>
                  )}
                </div>
              </div>

              <table className="w-full text-sm border-t border-b border-slate-200">
                <thead>
                  <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
                    <th className="py-3">Description</th>
                    <th className="py-3 text-right">Qty</th>
                    <th className="py-3 text-right">Net</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="py-4 font-medium text-slate-900">{invoice.product_name}</td>
                    <td className="py-4 text-right text-slate-600">1</td>
                    <td className="py-4 text-right font-medium text-slate-900">£{Number(invoice.subtotal).toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-64 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal (ex VAT)</span>
                    <span>£{Number(invoice.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>VAT (20%)</span>
                    <span>£{Number(invoice.vat).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-900 text-lg pt-2 border-t border-slate-200">
                    <span>Total Paid</span>
                    <span>£{Number(invoice.total).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {invoice.booking_id && (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between print:hidden">
                  <span className="text-xs text-slate-500">How was your installation journey?</span>
                  <Link
                    href={`/feedback/${invoice.booking_id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    <MessageSquareHeart className="w-4 h-4" /> Rate Your Experience
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
