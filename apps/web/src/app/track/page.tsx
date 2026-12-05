'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Calendar,
  Check,
  CreditCard,
  FileText,
  Info,
  MessageSquareHeart,
  PackageCheck,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { resolveAndScrubCustomerToken } from '@/lib/customerToken';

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
  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<BookingStatus | null>(null);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const fetchBooking = useCallback(async (rawId: string, rawToken: string) => {
    const id = rawId.trim().toUpperCase();
    if (!id) {
      setError('Enter your Booking ID to check status.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const tok = resolveAndScrubCustomerToken(`booking_${id}`, rawToken);
      if (tok && !rawToken) setAccessToken(tok);
      const query = tok ? `?token=${encodeURIComponent(tok)}` : '';
      const res = await apiFetch<BookingStatus>(`/bookings/${encodeURIComponent(id)}${query}`);
      setData(res);
      setLastUpdated(new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    } catch (err: any) {
      setData(null);
      const msg = String(err?.message || '');
      if (msg.includes('Unauthorized') || msg.includes('Forbidden') || msg.includes('401') || msg.includes('403')) {
        setError('A valid customer access token is required to view this booking. Use the link from your booking confirmation or contact support.');
      } else {
        setError(`No booking found for "${id}". Check your Booking ID and access token.`);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get('bookingId') || '';
    const tok = resolveAndScrubCustomerToken(urlId ? `booking_${urlId.toUpperCase()}` : 'track_default');
    if (urlId) setBookingId(urlId.toUpperCase());
    if (tok) setAccessToken(tok);
    if (urlId && tok) {
      fetchBooking(urlId, tok);
    }
  }, [fetchBooking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBooking(bookingId, accessToken);
  };

  const isSelfInstall = data?.slotTime === 'Next-Day Courier Dispatch';
  const isPaid = data?.quoteStatus === 'PAID';
  const isCompleted = data ? ['COMPLETE', 'CLOSED'].includes(data.installStatus) : false;
  const isInProgress = data ? ['IN_PROGRESS', 'COMPLETE', 'CLOSED'].includes(data.installStatus) : false;
  const isAssigned = Boolean(data?.installer && data.installer !== 'Unassigned');

  const timelineSteps = data
    ? isSelfInstall
      ? [
          { label: 'Order request received', done: true, detail: `Reference ${data.bookingId}` },
          { label: 'Quotation / payment', done: isPaid, detail: isPaid ? 'Payment verified' : 'Payment pending' },
          { label: 'Order confirmed', done: isPaid || data.status === 'CONFIRMED', detail: data.status },
          { label: 'Fulfilment progress', done: isInProgress, detail: 'Live courier tracking unavailable until dispatch integration' },
          { label: 'Delivery completed', done: isCompleted, detail: isCompleted ? 'Completed' : 'Pending' },
        ]
      : [
          { label: 'Booking received', done: true, detail: `Reference ${data.bookingId}` },
          { label: 'Quotation / payment', done: isPaid, detail: isPaid ? 'Payment verified' : 'Payment pending' },
          { label: 'Appointment scheduled', done: Boolean(data.slotDate && data.slotTime), detail: `${data.slotDate} at ${data.slotTime}` },
          { label: 'Engineer assigned', done: isAssigned, detail: isAssigned ? String(data.installer) : 'Awaiting allocation' },
          { label: 'Installation in progress', done: isInProgress, detail: data.installStatus },
          { label: 'Installation completed', done: isCompleted, detail: isCompleted ? 'Completed' : 'Pending' },
        ]
    : [];

  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] py-10 sm:py-12 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-blue-200 text-[#2563EB] text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> Customer Order &amp; Installation Portal
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1220]">
            Track Your Booking &amp; Installation
          </h1>
          <p className="text-sm text-[#64748B] max-w-xl mx-auto">
            Enter your Booking ID and customer access token to view real-time status, quotation, VAT invoice, or submit feedback.
          </p>
        </div>

        {/* Lookup Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-5">
            <label htmlFor="track-booking-id" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
              Booking Reference *
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                id="track-booking-id"
                required
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value.toUpperCase())}
                placeholder="e.g. BK-12345"
                className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm uppercase font-mono text-[#0B1220]"
              />
            </div>
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="track-access-token" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
              Customer Access Token *
            </label>
            <input
              id="track-access-token"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="Paste token from confirmation"
              autoComplete="off"
              className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm font-mono text-[#0B1220]"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold disabled:opacity-50 transition-colors"
            >
              {loading ? 'Checking...' : 'Track'}
            </button>
          </div>
        </form>

        {/* Loading Skeleton */}
        {loading && !data && (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4 animate-pulse" aria-busy="true">
            <div className="h-6 w-48 bg-[#F1F5F9] rounded" />
            <div className="h-20 bg-[#F1F5F9] rounded-xl" />
            <div className="h-32 bg-[#F1F5F9] rounded-xl" />
          </div>
        )}

        {/* Error Recovery */}
        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50/80 border border-red-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#B91C1C]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
            {bookingId && (
              <button
                type="button"
                onClick={() => fetchBooking(bookingId, accessToken)}
                className="min-h-[38px] px-3.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-[#B91C1C] shrink-0"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {/* Authorized Tracking Overview & Timeline */}
        {data && (
          <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs overflow-hidden">
            <div className="px-6 py-5 border-b border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#2563EB]">{data.bookingId}</span>
                  <span className="text-xs text-[#64748B]">•</span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                    {isSelfInstall ? (
                      <>
                        <PackageCheck className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" /> Self-Install
                      </>
                    ) : (
                      <>
                        <Wrench className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" /> Professionally Fitted
                      </>
                    )}
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1220] mt-0.5">
                  {data.productName}
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    isCompleted
                      ? 'bg-[#ECFDF5] text-[#047857] border-emerald-200'
                      : 'bg-[#EFF6FF] text-[#2563EB] border-blue-200'
                  }`}
                >
                  {isSelfInstall ? data.status : data.installStatus}
                </span>
                <button
                  type="button"
                  onClick={() => fetchBooking(data.bookingId, accessToken)}
                  disabled={loading}
                  aria-label="Refresh booking status"
                  className="min-h-[38px] px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-xs font-semibold text-[#0B1220] inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  Refresh
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Visual Progress Timeline */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-sm font-bold text-[#0B1220]">
                    {isSelfInstall ? 'Self-Install Order Progress' : 'Installation Progress'}
                  </h3>
                  {lastUpdated && (
                    <span className="text-[11px] text-[#64748B] font-mono">Updated {lastUpdated}</span>
                  )}
                </div>

                <ol className="space-y-3" aria-label="Order progress timeline">
                  {timelineSteps.map((step, idx) => (
                    <li key={step.label} className="flex items-start gap-3">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                          step.done
                            ? 'bg-[#047857] text-white'
                            : 'bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B]'
                        }`}
                      >
                        {step.done ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : idx + 1}
                      </span>
                      <div className="flex-1 min-w-0 pb-2 border-b border-[#E2E8F0]/60 last:border-b-0">
                        <div className={`text-xs sm:text-sm font-semibold ${step.done ? 'text-[#0B1220]' : 'text-[#64748B]'}`}>
                          {step.label}
                        </div>
                        <div className="text-xs text-[#64748B] mt-0.5">{step.detail}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Order & Appointment Summary */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <dt className="text-xs text-[#64748B]">Customer</dt>
                  <dd className="font-semibold text-[#0B1220] mt-0.5">{data.customerName}</dd>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <dt className="text-xs text-[#64748B]">Vehicle Registration</dt>
                  <dd className="font-mono font-semibold text-[#0B1220] uppercase mt-0.5">
                    {data.vehicleReg || 'TBC'}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <dt className="text-xs text-[#64748B] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                    {isSelfInstall ? 'Fulfilment Method' : 'Fitting Slot'}
                  </dt>
                  <dd className="font-semibold text-[#0B1220] mt-0.5">
                    {isSelfInstall ? data.slotTime : `${data.slotDate} at ${data.slotTime}`}
                  </dd>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
                  <dt className="text-xs text-[#64748B]">Payment Status</dt>
                  <dd className={`font-semibold mt-0.5 ${isPaid ? 'text-[#047857]' : 'text-[#92400E]'}`}>
                    {isPaid ? 'Verified Payment Received' : 'Payment Pending'}
                    {typeof data.total === 'number' ? ` (£${Number(data.total).toFixed(2)})` : ''}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#64748B] flex items-start gap-2">
                <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Notification logs are recorded internally (external email/SMS delivery pending DEC-07).
                </span>
              </div>

              {/* Authorized Customer Actions */}
              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[#E2E8F0]">
                {data.quoteId && (
                  <Link
                    href={`/quote/${data.quoteId}${accessToken ? `?token=${encodeURIComponent(accessToken)}` : ''}`}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                  >
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    {isPaid ? 'View Quotation' : 'View Quote & Payment Status'}
                  </Link>
                )}
                {data.invoiceId && (
                  <Link
                    href={`/invoice/${data.invoiceId}${accessToken ? `?token=${encodeURIComponent(accessToken)}` : ''}`}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                  >
                    <FileText className="w-4 h-4" aria-hidden="true" /> View VAT Invoice
                  </Link>
                )}
                <Link
                  href={`/feedback/${data.bookingId}${accessToken ? `?token=${encodeURIComponent(accessToken)}` : ''}`}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0B1220] text-xs font-semibold transition-colors"
                >
                  <MessageSquareHeart className="w-4 h-4 text-[#2563EB]" aria-hidden="true" /> Submit Feedback
                </Link>
                <a
                  href="tel:+447845991999"
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0B1220] text-xs font-semibold transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#2563EB]" aria-hidden="true" /> Support
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
