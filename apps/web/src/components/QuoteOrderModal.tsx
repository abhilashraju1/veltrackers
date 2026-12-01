'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X, CheckCircle2, Send, AlertTriangle, Calendar, Clock, PackageCheck, ExternalLink } from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';

interface QuoteOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

interface AvailabilityResponse {
  productId: string;
  date: string;
  inStock: boolean;
  availableQty: number;
  dailyCapacity: number;
  fittingMinutes: number;
  slotsAvailable: string[];
  isBookable: boolean;
}

interface BookingResponse {
  bookingId: string;
  quoteId: string;
  orderId: string;
  jobId: string;
  feedbackUrl: string;
  quoteUrl: string;
}

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function QuoteOrderModal({ isOpen, onClose, product }: QuoteOrderModalProps) {
  const [mode, setMode] = useState<'BOOK' | 'ENQUIRY'>('BOOK');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [postcode, setPostcode] = useState('BD9 4JB');
  const [vehicleReg, setVehicleReg] = useState('');
  const [channel, setChannel] = useState<'WHATSAPP' | 'WEBSITE' | 'EMAIL' | 'PHONE'>('WHATSAPP');
  const [slotDate, setSlotDate] = useState<string>(getDefaultDate);
  const [slotTime, setSlotTime] = useState<string>('09:00');
  const [message, setMessage] = useState('');

  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadingAvail, setLoadingAvail] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [createdQuoteId, setCreatedQuoteId] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<BookingResponse | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !product) return;
    let active = true;
    setLoadingAvail(true);
    apiFetch<AvailabilityResponse>(`/availability?productId=${encodeURIComponent(product.id)}&date=${encodeURIComponent(slotDate)}`)
      .then((res) => {
        if (!active) return;
        setAvailability(res);
        if (res.slotsAvailable.length > 0 && !res.slotsAvailable.includes(slotTime)) {
          setSlotTime(res.slotsAvailable[0]);
        }
        if (!res.isBookable) {
          setMode('ENQUIRY');
        }
      })
      .catch(() => {
        if (!active) return;
        setAvailability(null);
      })
      .finally(() => {
        if (active) setLoadingAvail(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, product, slotDate]);

  if (!isOpen || !product) return null;

  const isAvailable = availability ? availability.isBookable : product.inStock;
  const isOutOfStock = !isAvailable;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'BOOK' && isAvailable) {
        const res = await apiFetch<BookingResponse>('/bookings', {
          method: 'POST',
          body: JSON.stringify({
            productId: product.id,
            name,
            phone,
            email,
            postcode,
            vehicleReg,
            slotDate,
            slotTime,
            channel,
          }),
        });
        setCreatedBooking(res);
      } else {
        const res = await apiFetch<{ quotation: { id: string } }>('/enquiries', {
          method: 'POST',
          body: JSON.stringify({
            name,
            phone,
            email,
            postcode,
            vehicleReg,
            productName: product.name,
            productSlug: product.slug,
            sellPrice: product.sellPrice,
            channel,
            message:
              message ||
              (isOutOfStock
                ? `Out-of-stock order request for ${product.name} (${product.sku})`
                : `Quote / order request for ${product.name}`),
            isOutOfStockRequest: isOutOfStock,
          }),
        });
        setCreatedQuoteId(res.quotation.id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setCreatedQuoteId(null);
    setCreatedBooking(null);
    setName('');
    setPhone('');
    setEmail('');
    setVehicleReg('');
    setMessage('');
    setError('');
    setMode('BOOK');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {isOutOfStock ? 'Unavailable / Backorder Request' : 'Live Stock & Instant Booking'}
            </span>
            <h3 className="font-bold text-slate-900 text-lg leading-tight">{product.name}</h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {createdBooking ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-xl font-bold text-slate-900">
              Booking {createdBooking.bookingId} Confirmed!
            </h4>
            <p className="text-sm text-slate-600">
              Stock reserved and fitting slot <span className="font-semibold">{slotDate} at {slotTime}</span> allocated.
              A confirmation email &amp; journey link has been logged for <span className="font-semibold">{email}</span>.
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-left space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Quotation ID</span>
                <span className="font-mono font-semibold text-slate-900">{createdBooking.quoteId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Installation Job</span>
                <span className="font-mono font-semibold text-slate-900">{createdBooking.jobId}</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <Link
                href={createdBooking.quoteUrl}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 px-3 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Review &amp; Pay Quote <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <Link
                href={createdBooking.feedbackUrl}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] py-2.5 px-3 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                Journey Feedback <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="w-full py-2 rounded-lg text-xs text-slate-500 hover:text-slate-800"
            >
              Close
            </button>
          </div>
        ) : createdQuoteId ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-xl font-bold text-slate-900">
              Quotation {createdQuoteId} Created!
            </h4>
            <p className="text-sm text-slate-600">
              Your {isOutOfStock ? 'unavailable product order' : 'quote'} has been logged in the VELTRACKERS CRM
              Quotations &amp; Unified Inbox. Our reply will be sent directly via{' '}
              <span className="font-semibold text-slate-900">{channel}</span>.
            </p>
            <div className="flex gap-2">
              <Link
                href={`/quote/${createdQuoteId}`}
                onClick={resetAndClose}
                className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Open Quote
              </Link>
              <button
                type="button"
                onClick={resetAndClose}
                className="flex-1 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Live Stock & Fitting Capacity Banner */}
            <div
              className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs ${
                loadingAvail
                  ? 'bg-slate-50 border-slate-200 text-slate-600'
                  : isAvailable
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {isAvailable ? (
                <PackageCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              )}
              <div className="flex-1">
                {loadingAvail ? (
                  <span>Checking live stock &amp; installer capacity for {slotDate}...</span>
                ) : availability ? (
                  isAvailable ? (
                    <span>
                      <strong>Available for Booking:</strong> {availability.availableQty} unit(s) in stock ·{' '}
                      {availability.slotsAvailable.length} fitting slot(s) open on {availability.date} (
                      {availability.fittingMinutes} min install).
                    </span>
                  ) : (
                    <span>
                      <strong>Currently Unavailable:</strong>{' '}
                      {availability.availableQty <= 0
                        ? '0 units in stock.'
                        : `Daily capacity (${availability.dailyCapacity}/day) full for ${availability.date}.`}{' '}
                      Try another date or submit an enquiry/backorder below.
                    </span>
                  )
                ) : (
                  <span>
                    {product.inStock
                      ? 'In stock for booking or quotation.'
                      : 'Currently out of stock. Submit your order details below to reserve the next unit.'}
                  </span>
                )}
              </div>
            </div>

            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 text-xs font-semibold">
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => setMode('BOOK')}
                className={`py-2 rounded-lg transition ${
                  mode === 'BOOK' && isAvailable
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600 disabled:opacity-40'
                }`}
              >
                Book &amp; Reserve Slot
              </button>
              <button
                type="button"
                onClick={() => setMode('ENQUIRY')}
                className={`py-2 rounded-lg transition ${
                  mode === 'ENQUIRY' || !isAvailable
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Request Quote / Enquiry
              </button>
            </div>

            {mode === 'BOOK' && (
              <div className="grid grid-cols-2 gap-3 text-sm bg-blue-50/50 border border-blue-100 rounded-xl p-3">
                <div>
                  <label className="flex items-center gap-1 font-medium text-slate-700 mb-1 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" /> Fitting Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={slotDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setSlotDate(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 font-medium text-slate-700 mb-1 text-xs">
                    <Clock className="w-3.5 h-3.5 text-blue-600" /> Time Slot *
                  </label>
                  <select
                    value={slotTime}
                    onChange={(e) => setSlotTime(e.target.value)}
                    disabled={!availability || availability.slotsAvailable.length === 0}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    {(availability?.slotsAvailable ?? ['09:00', '11:30', '14:00', '16:30']).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Smith"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Phone / WhatsApp *</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+44 7700 900123"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@fleet.co.uk"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Vehicle Reg</label>
                <input
                  value={vehicleReg}
                  onChange={(e) => setVehicleReg(e.target.value)}
                  placeholder="BD23 KLP"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 uppercase focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Postcode</label>
                <input
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  placeholder="BD9 4JB"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 uppercase focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Reply Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">Email</option>
                  <option value="WEBSITE">Website / SMS</option>
                  <option value="PHONE">Phone Call</option>
                </select>
              </div>
            </div>

            {mode === 'ENQUIRY' && (
              <div className="text-sm">
                <label className="block font-medium text-slate-700 mb-1">Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Preferred fitting date or fleet quantity..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            )}

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div>
                <span className="text-xs text-slate-500 block">Unit Price (inc VAT)</span>
                <span className="text-lg font-bold text-slate-900">£{product.sellPrice.toFixed(2)}</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting
                  ? 'Processing...'
                  : mode === 'BOOK' && isAvailable
                  ? 'Confirm Booking'
                  : isOutOfStock
                  ? 'Order Unavailable Item'
                  : 'Submit Quote Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
