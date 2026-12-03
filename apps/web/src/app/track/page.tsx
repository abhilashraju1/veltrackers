'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Calendar, Wrench, FileText, CreditCard, MessageSquareHeart, ShieldCheck } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface BookingStatus {
  bookingId: string;
  customerName: string;
  productName: string;
  vehicleReg?: string;
  slotDate: string;
  slotTime: string;
  status: string;
  installer?: string | null;
  installStatus: string;
  slaDue?: string | null;
  quoteId?: string | null;
  quoteStatus?: string | null;
  total?: number | null;
  invoiceId?: string | null;
}

export default function TrackBookingPage() {
  const [bookingId, setBookingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<BookingStatus | null>(null);
  const [error, setError] = useState('');

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = bookingId.trim().toUpperCase();
    if (!id) return;
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await apiFetch<BookingStatus>(`/bookings/${encodeURIComponent(id)}`);
      setData(res);
    } catch {
      setError(`No booking found for "${id}". Check your confirmation email (e.g. BK-35221).`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" /> Customer Journey Portal
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Track Your Booking &amp; Installation</h1>
          <p className="text-sm text-slate-600">
            Enter your VELTRACKERS Booking ID to view your fitting slot, assigned engineer, quote, VAT invoice, or leave feedback.
          </p>
        </div>

        <form onSubmit={handleLookup} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              required
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              placeholder="Enter Booking ID (e.g. BK-35221)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm uppercase font-mono focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm text-center">
            {error}
          </div>
        )}

        {data && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-xs text-blue-300 font-mono font-bold">{data.bookingId}</span>
                <h2 className="text-lg font-bold">{data.productName}</h2>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                {data.installStatus}
              </span>
            </div>

            <div className="p-6 space-y-5 text-sm">
              {/* 4-Step Visual Journey Stepper */}
              <div className="grid grid-cols-4 gap-2 text-center pb-4 border-b border-slate-100">
                {[
                  { label: 'Booked', done: true },
                  { label: 'Assigned', done: Boolean(data.installer && data.installer !== 'Unassigned') },
                  { label: 'Installed', done: ['COMPLETE', 'CLOSED'].includes(data.installStatus) },
                  { label: 'Paid', done: data.quoteStatus === 'PAID' || Boolean(data.invoiceId) },
                ].map((step, idx) => (
                  <div key={step.label} className="space-y-1">
                    <div
                      className={`h-1.5 rounded-full ${
                        step.done ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                    <div className={`text-[11px] font-bold ${step.done ? 'text-emerald-700' : 'text-slate-400'}`}>
                      {idx + 1}. {step.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-slate-500 block">Customer</span>
                  <span className="font-semibold text-slate-900">{data.customerName}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Vehicle Reg</span>
                  <span className="font-mono font-semibold text-slate-900 uppercase">{data.vehicleReg || 'TBD'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs text-slate-500 block">Fitting Slot</span>
                    <span className="font-semibold text-slate-900">{data.slotDate} at {data.slotTime}</span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Wrench className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-xs text-slate-500 block">Assigned Engineer</span>
                    <span className="font-semibold text-slate-900">{data.installer || 'Allocating (3-Day SLA)'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-4 border-t border-slate-100">
                {data.quoteId && (
                  <Link
                    href={`/quote/${data.quoteId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {data.quoteStatus === 'PAID' ? 'View Paid Quote' : 'Review & Pay Quote'}
                  </Link>
                )}
                {data.invoiceId && (
                  <Link
                    href={`/invoice/${data.invoiceId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                  >
                    <FileText className="w-3.5 h-3.5" /> View VAT Invoice
                  </Link>
                )}
                <Link
                  href={`/feedback/${data.bookingId}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  <MessageSquareHeart className="w-3.5 h-3.5" /> Rate Experience
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
