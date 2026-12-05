'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';
import { getProductPackages } from '@/lib/packages';
import {
  BookingProgressBar,
  BookingSummarySidebar,
  StepDefinition,
} from '@/components/booking/BookingParts';

interface QuoteOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: (Product & { packageId?: string }) | null;
  initialVehicle?: {
    category?: string;
    reg?: string;
    postcode?: string;
  };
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
  feedbackUrl?: string;
  quoteUrl?: string;
  customerAccessToken?: string;
  notification?: {
    requested: boolean;
    delivered: boolean;
    status: string;
  };
}

const UK_REG_REGEX = /^[A-Z0-9\s-]{2,10}$/;
const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FITTED_STEPS: StepDefinition[] = [
  { number: 1, title: 'Vehicle' },
  { number: 2, title: 'Package' },
  { number: 3, title: 'Appointment' },
  { number: 4, title: 'Details' },
  { number: 5, title: 'Review' },
  { number: 6, title: 'Confirmed' },
];

const SELF_INSTALL_STEPS: StepDefinition[] = [
  { number: 1, title: 'Product' },
  { number: 2, title: 'Package' },
  { number: 3, title: 'Fulfilment' },
  { number: 4, title: 'Details' },
  { number: 5, title: 'Review' },
  { number: 6, title: 'Confirmed' },
];

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function QuoteOrderModal({
  isOpen,
  onClose,
  product,
  initialVehicle,
}: QuoteOrderModalProps) {
  const [step, setStep] = useState(1);
  const [selectedPkgId, setSelectedPkgId] = useState('std');
  const [requestKind, setRequestKind] = useState<'BOOK' | 'ENQUIRY'>('BOOK');

  // Step 1: Vehicle
  const [vehicleCategory, setVehicleCategory] = useState('cars');
  const [vehicleMakeModel, setVehicleMakeModel] = useState('');
  const [vehicleReg, setVehicleReg] = useState('');

  // Step 3: Appointment / Fulfilment
  const [postcode, setPostcode] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [slotDate, setSlotDate] = useState<string>(getDefaultDate);
  const [slotTime, setSlotTime] = useState<string>('');

  // Step 4: Customer
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [channel, setChannel] = useState<'WEBSITE' | 'WHATSAPP' | 'EMAIL' | 'PHONE'>('WEBSITE');
  const [message, setMessage] = useState('');

  // Availability & Live Price Revalidation
  const [availability, setAvailability] = useState<AvailabilityResponse | null>(null);
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [availError, setAvailError] = useState('');
  const [priceNotice, setPriceNotice] = useState('');
  const [liveUnitPriceOverride, setLiveUnitPriceOverride] = useState<number | null>(null);

  // Validation & Submission
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const [createdBooking, setCreatedBooking] = useState<BookingResponse | null>(null);
  const [createdQuoteId, setCreatedQuoteId] = useState<string | null>(null);
  const [createdAccessToken, setCreatedAccessToken] = useState<string | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const errorBannerRef = useRef<HTMLDivElement>(null);

  const packages = useMemo(() => (product ? getProductPackages(product) : []), [product]);

  // Reset & initialize when modal opens for a product
  useEffect(() => {
    if (!isOpen || !product) return;
    setStep(1);
    setSelectedPkgId(product.packageId || 'std');
    setRequestKind(product.inStock ? 'BOOK' : 'ENQUIRY');
    setFieldErrors({});
    setSubmitError('');
    setPriceNotice('');
    setLiveUnitPriceOverride(null);
    setCreatedBooking(null);
    setCreatedQuoteId(null);
    setCreatedAccessToken(null);

    const search =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    setVehicleReg((initialVehicle?.reg || search?.get('reg') || '').toUpperCase());
    setPostcode((initialVehicle?.postcode || search?.get('postcode') || '').toUpperCase());
    if (initialVehicle?.category) setVehicleCategory(initialVehicle.category);

    setTimeout(() => closeBtnRef.current?.focus(), 20);
  }, [isOpen, product, initialVehicle]);

  const loadAvailability = useCallback(
    async (targetDate: string) => {
      if (!product) return;
      setLoadingAvail(true);
      setAvailError('');
      try {
        const res = await apiFetch<AvailabilityResponse>(
          `/availability?productId=${encodeURIComponent(product.id)}&date=${encodeURIComponent(targetDate)}`,
        );
        setAvailability(res);
        if (!res.isBookable) {
          setRequestKind('ENQUIRY');
          setSlotTime('');
        } else if (res.slotsAvailable.length > 0) {
          setSlotTime((prev) => (res.slotsAvailable.includes(prev) ? prev : res.slotsAvailable[0]));
        } else {
          setSlotTime('');
        }
        return res;
      } catch {
        setAvailError('Unable to check live appointment availability right now.');
        setAvailability(null);
        return null;
      } finally {
        setLoadingAvail(false);
      }
    },
    [product],
  );

  useEffect(() => {
    if (!isOpen || !product) return;
    loadAvailability(slotDate);
  }, [isOpen, product, slotDate, loadAvailability]);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submittingRef.current) {
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const baseActivePkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const activePkg =
    liveUnitPriceOverride !== null
      ? { ...baseActivePkg, price: liveUnitPriceOverride }
      : baseActivePkg;

  const isAvailable = availability ? availability.isBookable : product.inStock;
  const isOutOfStock = !isAvailable;
  const steps = product.installRequired ? FITTED_STEPS : SELF_INSTALL_STEPS;

  const validateStep = (targetStep: number): boolean => {
    const next: Record<string, string> = {};

    if (targetStep === 1) {
      const regTrimmed = vehicleReg.trim().toUpperCase();
      if (product.installRequired && !regTrimmed) {
        next.vehicleReg = 'Enter your vehicle registration for installation planning (e.g. BD23 KLP).';
      } else if (regTrimmed && !UK_REG_REGEX.test(regTrimmed)) {
        next.vehicleReg = 'Enter a valid UK registration format (2–10 characters).';
      }
    }

    if (targetStep === 3) {
      const pcTrimmed = postcode.trim().toUpperCase();
      if (product.installRequired) {
        if (!pcTrimmed) {
          next.postcode = 'Enter your installation postcode (e.g. BD9 4JB).';
        } else if (!UK_POSTCODE_REGEX.test(pcTrimmed)) {
          next.postcode = 'Enter a valid UK postcode (e.g. BD9 4JB).';
        }
        if (requestKind === 'BOOK' && !isOutOfStock) {
          if (!slotDate) next.slotDate = 'Select an installation date.';
          if (!slotTime) next.slotTime = 'Select an available appointment slot.';
        }
      } else if (pcTrimmed && !UK_POSTCODE_REGEX.test(pcTrimmed)) {
        next.postcode = 'Enter a valid UK postcode (e.g. BD9 4JB).';
      }
    }

    if (targetStep === 4) {
      if (!name.trim() || name.trim().length < 2) {
        next.name = 'Enter your full name.';
      }
      if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
        next.email = 'Enter a valid email address.';
      }
      if (!phone.trim() || phone.trim().length < 7) {
        next.phone = 'Enter a valid contact telephone number.';
      }
    }

    setFieldErrors(next);
    if (Object.keys(next).length > 0) {
      setTimeout(() => errorBannerRef.current?.focus(), 10);
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setSubmitError('');
    setStep((s) => Math.min(5, s + 1));
  };

  const handleBack = () => {
    setFieldErrors({});
    setSubmitError('');
    setPriceNotice('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    if (submittingRef.current || createdBooking || createdQuoteId) return;
    if (!validateStep(1) || !validateStep(3) || !validateStep(4)) return;

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    setPriceNotice('');

    try {
      // Pre-submit server price & availability check (Price Change & Out-of-Stock Recovery)
      try {
        const freshProd = await apiFetch<Product>(`/products/${encodeURIComponent(product.slug)}`);
        const freshPkgs = getProductPackages(freshProd);
        const freshPkg = freshPkgs.find((p) => p.id === selectedPkgId) || freshPkgs[0];
        if (freshPkg && Number(freshPkg.price.toFixed(2)) !== Number(activePkg.price.toFixed(2))) {
          setLiveUnitPriceOverride(freshPkg.price);
          setPriceNotice(
            `Authoritative pricing updated from £${activePkg.price.toFixed(2)} to £${freshPkg.price.toFixed(2)}. Please review the updated total and confirm again.`,
          );
          return;
        }
        if (!freshProd.inStock && requestKind === 'BOOK') {
          setRequestKind('ENQUIRY');
          await loadAvailability(slotDate);
          setSubmitError(
            'This item is no longer available for direct stock reservation. You can submit an availability enquiry below instead.',
          );
          return;
        }
      } catch {
        // Proceed to authoritative server endpoint if pre-check fails transiently
      }

      if (requestKind === 'BOOK' && isAvailable) {
        const res = await apiFetch<BookingResponse>('/bookings', {
          method: 'POST',
          body: JSON.stringify({
            productId: product.id,
            packageId: activePkg.id,
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            postcode: postcode.trim().toUpperCase() || 'BD9 4JB',
            vehicleReg: vehicleReg.trim().toUpperCase() || 'TBC',
            slotDate: product.installRequired ? slotDate : getDefaultDate(),
            slotTime: product.installRequired ? slotTime : 'Next-Day Courier Dispatch',
            channel,
          }),
        });
        setCreatedBooking(res);
        setCreatedAccessToken(res.customerAccessToken || null);
        setStep(6);
      } else {
        const res = await apiFetch<{
          quotation: { id: string };
          customerAccessToken?: string;
        }>('/enquiries', {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            postcode: postcode.trim().toUpperCase(),
            vehicleReg: vehicleReg.trim().toUpperCase() || 'TBC',
            productId: product.id,
            productName: product.name,
            productSlug: product.slug,
            packageId: activePkg.id,
            channel,
            message:
              message.trim() ||
              (isOutOfStock
                ? `Out-of-stock enquiry for ${product.name} (${product.sku})${vehicleMakeModel ? ` — ${vehicleMakeModel}` : ''}`
                : `Quotation request for ${product.name}${addressLine ? ` — ${addressLine}` : ''}`),
            isOutOfStockRequest: isOutOfStock,
          }),
        });
        setCreatedQuoteId(res.quotation.id);
        setCreatedAccessToken(res.customerAccessToken || null);
        setStep(6);
      }
    } catch (err: any) {
      const msg = String(err?.message || 'Unable to complete your request.');
      if (msg.toLowerCase().includes('slot') || msg.toLowerCase().includes('booked')) {
        await loadAvailability(slotDate);
        setStep(3);
        setSubmitError(
          'That installation slot was just booked by another customer. Available slots have been refreshed—please choose another time.',
        );
      } else if (msg.toLowerCase().includes('stock') || msg.toLowerCase().includes('reserved')) {
        await loadAvailability(slotDate);
        setRequestKind('ENQUIRY');
        setSubmitError(
          'Stock for this unit is no longer available for immediate reservation. You can submit an out-of-stock enquiry without losing your details.',
        );
      } else {
        setSubmitError(msg);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const errorEntries = Object.entries(fieldErrors);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guided-booking-title"
      className="fixed inset-0 z-50 bg-[#0B1220]/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-5xl max-h-[95vh] sm:rounded-3xl rounded-t-3xl border border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
              {product.installRequired ? 'Professionally Fitted Booking' : 'Self-Install Order & Quote'}
            </p>
            <h2 id="guided-booking-title" className="font-display text-base sm:text-lg font-bold text-[#0B1220] truncate">
              {product.name}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close booking dialog"
            disabled={submitting}
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-center text-[#0B1220] shrink-0 disabled:opacity-50"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 6-Stage Progress Indicator */}
        <BookingProgressBar steps={steps} currentStep={step} />

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Main Interactive Step Area */}
            <div className="lg:col-span-7 space-y-5">
              {/* Collapsible Mobile Summary */}
              {step < 6 && (
                <details className="lg:hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                  <summary className="font-semibold text-[#0B1220] flex items-center justify-between cursor-pointer list-none">
                    <span>
                      Summary: {product.name} — <strong className="font-mono">£{activePkg.price.toFixed(2)}</strong>
                    </span>
                    <ChevronDown className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                  </summary>
                  <div className="mt-3 pt-3 border-t border-[#E2E8F0] space-y-1 text-[#64748B]">
                    <div>Option: {activePkg.label}</div>
                    <div>Recurring: {activePkg.recurringNote}</div>
                    {product.installRequired && slotDate && (
                      <div>
                        Slot: {slotDate} {slotTime}
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Accessible Error Summary */}
              {(errorEntries.length > 0 || submitError) && (
                <div
                  ref={errorBannerRef}
                  tabIndex={-1}
                  role="alert"
                  className="rounded-2xl border border-red-200 bg-red-50/80 p-4 text-xs sm:text-sm text-[#B91C1C] space-y-1.5"
                >
                  <div className="font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Please check the following before continuing:</span>
                  </div>
                  {submitError && <p>{submitError}</p>}
                  {errorEntries.length > 0 && (
                    <ul className="list-disc pl-5 space-y-0.5">
                      {errorEntries.map(([key, msg]) => (
                        <li key={key}>{msg}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {priceNotice && (
                <div
                  role="alert"
                  className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-[#92400E] flex items-start gap-2.5"
                >
                  <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{priceNotice}</span>
                </div>
              )}

              {/* STEP 1: Vehicle & Product */}
              {step === 1 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      {product.installRequired ? '1. Vehicle & Selected Hardware' : '1. Selected Hardware & Vehicle Reference'}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                      Confirm your selected unit and enter your vehicle details below.
                    </p>
                  </div>

                  {isOutOfStock && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm text-[#92400E] space-y-1">
                      <div className="font-semibold">Currently out of stock for instant reservation</div>
                      <p>
                        You can continue through this guided flow to submit an availability enquiry—no stock
                        reservation or payment will be taken.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="booking-vehicle-cat" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Vehicle Type
                      </label>
                      <select
                        id="booking-vehicle-cat"
                        value={vehicleCategory}
                        onChange={(e) => setVehicleCategory(e.target.value)}
                        className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                      >
                        <option value="cars">Car or Luxury 4x4 / SUV</option>
                        <option value="vans">Van or Commercial Fleet</option>
                        <option value="motorhomes">Motorhome or Caravan</option>
                        <option value="plant-machinery">Plant, Trailer or Machinery</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="booking-vehicle-reg" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Vehicle Registration {product.installRequired ? '*' : '(Optional)'}
                      </label>
                      <input
                        id="booking-vehicle-reg"
                        value={vehicleReg}
                        onChange={(e) => {
                          setVehicleReg(e.target.value.toUpperCase());
                          if (fieldErrors.vehicleReg) setFieldErrors((p) => ({ ...p, vehicleReg: '' }));
                        }}
                        placeholder="e.g. BD23 KLP"
                        aria-invalid={Boolean(fieldErrors.vehicleReg)}
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white font-mono text-sm font-semibold text-[#0B1220] uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="booking-vehicle-model" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                      Make &amp; Model (Optional — helps engineer preparation)
                    </label>
                    <input
                      id="booking-vehicle-model"
                      value={vehicleMakeModel}
                      onChange={(e) => setVehicleMakeModel(e.target.value)}
                      placeholder="e.g. Range Rover Autobiography / Ford Transit Custom"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                    />
                    <p className="text-[11px] text-[#64748B] mt-1.5">
                      Automatic DVLA registration lookup is pending integration; manual details are kept with your request.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 2: Package Configuration */}
              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      2. Package &amp; Subscription Configuration
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                      Select your hardware package. All one-time and recurring charges are validated server-side.
                    </p>
                  </div>

                  <div className="space-y-3" role="group" aria-label="Booking package selection">
                    {packages.map((pkg) => {
                      const selected = selectedPkgId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setSelectedPkgId(pkg.id);
                            setLiveUnitPriceOverride(null);
                            setPriceNotice('');
                          }}
                          className={`w-full min-h-[64px] text-left px-4 py-3.5 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                            selected
                              ? 'border-[#2563EB] bg-[#EFF6FF]/60 ring-1 ring-[#2563EB]'
                              : 'border-[#E2E8F0] bg-white hover:border-[#64748B]'
                          }`}
                        >
                          <div>
                            <div className="text-sm font-bold text-[#0B1220]">{pkg.label}</div>
                            <div className="text-xs text-[#64748B] mt-0.5">Recurring: {pkg.recurringNote}</div>
                          </div>
                          <div className="font-display text-base font-extrabold text-[#0B1220] tabular-nums shrink-0">
                            £{pkg.price.toFixed(2)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: Appointment (Fitted) OR Fulfilment (Self-Install) */}
              {step === 3 && product.installRequired && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      3. Installation Location &amp; Appointment
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                      Choose a live available fitting slot or switch to a quotation enquiry if you prefer flexible scheduling.
                    </p>
                  </div>

                  {!isOutOfStock && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRequestKind('BOOK')}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold ${
                          requestKind === 'BOOK'
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#E2E8F0] bg-white text-[#1E293B]'
                        }`}
                      >
                        Select Fitting Slot
                      </button>
                      <button
                        type="button"
                        onClick={() => setRequestKind('ENQUIRY')}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold ${
                          requestKind === 'ENQUIRY'
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#E2E8F0] bg-white text-[#1E293B]'
                        }`}
                      >
                        Request Quote Only
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="booking-postcode" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Installation Postcode *
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                          id="booking-postcode"
                          value={postcode}
                          onChange={(e) => {
                            setPostcode(e.target.value.toUpperCase());
                            if (fieldErrors.postcode) setFieldErrors((p) => ({ ...p, postcode: '' }));
                          }}
                          placeholder="e.g. BD9 4JB"
                          aria-invalid={Boolean(fieldErrors.postcode)}
                          className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white font-mono text-sm font-semibold text-[#0B1220] uppercase"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="booking-address" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Street / Fitting Address (Optional)
                      </label>
                      <input
                        id="booking-address"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="Home, workplace, or Bradford BD9"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                      />
                    </div>
                  </div>

                  {requestKind === 'BOOK' && !isOutOfStock && (
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex-1 min-w-[180px]">
                          <label htmlFor="booking-slot-date" className="block text-xs font-semibold text-[#0B1220] mb-1">
                            Preferred Fitting Date *
                          </label>
                          <div className="relative">
                            <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                            <input
                              id="booking-slot-date"
                              type="date"
                              min={new Date().toISOString().slice(0, 10)}
                              value={slotDate}
                              onChange={(e) => setSlotDate(e.target.value)}
                              className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#E2E8F0] bg-white text-sm text-[#0B1220]"
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => loadAvailability(slotDate)}
                          disabled={loadingAvail}
                          className="min-h-[40px] px-3.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-[#0B1220] inline-flex items-center gap-1.5 self-end"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${loadingAvail ? 'animate-spin' : ''}`} aria-hidden="true" />
                          Refresh Slots
                        </button>
                      </div>

                      {availError && (
                        <div className="text-xs text-[#B91C1C] font-medium">{availError}</div>
                      )}

                      <div>
                        <p className="text-xs font-semibold text-[#0B1220] mb-2 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                          Available Time Slots
                        </p>
                        {loadingAvail ? (
                          <div className="text-xs text-[#64748B] py-3">Checking live slot availability...</div>
                        ) : availability && availability.slotsAvailable.length > 0 ? (
                          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {availability.slotsAvailable.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                aria-pressed={slotTime === slot}
                                onClick={() => {
                                  setSlotTime(slot);
                                  if (fieldErrors.slotTime) setFieldErrors((p) => ({ ...p, slotTime: '' }));
                                }}
                                className={`min-h-[44px] rounded-xl border text-xs font-mono font-semibold transition-colors ${
                                  slotTime === slot
                                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                                    : 'border-[#E2E8F0] bg-white text-[#0B1220] hover:border-[#2563EB]'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-[#92400E]">
                            No open fitting slots remain on {slotDate}. Please select another date or choose
                            “Request Quote Only”.
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 3 && !product.installRequired && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      3. Fulfilment &amp; Delivery Details
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                      Self-install hardware does not require an engineer appointment. Choose whether to submit an order
                      request or quotation enquiry.
                    </p>
                  </div>

                  {!isOutOfStock && (
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRequestKind('BOOK')}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold ${
                          requestKind === 'BOOK'
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#E2E8F0] bg-white text-[#1E293B]'
                        }`}
                      >
                        Order Request (Reserve Stock)
                      </button>
                      <button
                        type="button"
                        onClick={() => setRequestKind('ENQUIRY')}
                        className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold ${
                          requestKind === 'ENQUIRY'
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                            : 'border-[#E2E8F0] bg-white text-[#1E293B]'
                        }`}
                      >
                        Request Quotation Only
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="booking-delivery-postcode" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Delivery Postcode (Optional)
                      </label>
                      <input
                        id="booking-delivery-postcode"
                        value={postcode}
                        onChange={(e) => {
                          setPostcode(e.target.value.toUpperCase());
                          if (fieldErrors.postcode) setFieldErrors((p) => ({ ...p, postcode: '' }));
                        }}
                        placeholder="e.g. BD9 4JB"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white font-mono text-sm font-semibold text-[#0B1220] uppercase"
                      />
                    </div>
                    <div>
                      <label htmlFor="booking-delivery-address" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Delivery / Fulfilment Notes (Optional)
                      </label>
                      <input
                        id="booking-delivery-address"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        placeholder="Address or dispatch preference"
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#64748B] flex items-start gap-2">
                    <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Courier rates and live dispatch dates are confirmed upon payment/quotation processing (Stripe
                      checkout activation pending DEC-05).
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 4: Customer Details */}
              {step === 4 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">4. Customer Details</h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                      Enter your contact details for booking reference and quotation access.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="booking-name" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Full Name *
                      </label>
                      <input
                        id="booking-name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                        }}
                        placeholder="e.g. Alex Morgan"
                        aria-invalid={Boolean(fieldErrors.name)}
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                      />
                    </div>

                    <div>
                      <label htmlFor="booking-phone" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Telephone / WhatsApp *
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                        }}
                        placeholder="e.g. 07845 991999"
                        aria-invalid={Boolean(fieldErrors.phone)}
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                      />
                    </div>

                    <div>
                      <label htmlFor="booking-email" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Email Address *
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                        }}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                      />
                    </div>

                    <div>
                      <label htmlFor="booking-channel" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                        Preferred Contact Channel
                      </label>
                      <select
                        id="booking-channel"
                        value={channel}
                        onChange={(e) => setChannel(e.target.value as 'WEBSITE' | 'WHATSAPP' | 'EMAIL' | 'PHONE')}
                        className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                      >
                        <option value="WEBSITE">Website Portal</option>
                        <option value="WHATSAPP">WhatsApp</option>
                        <option value="EMAIL">Email</option>
                        <option value="PHONE">Phone Call</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="booking-notes" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Any helpful vehicle, parking, or timing notes..."
                      className="w-full p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B1220]"
                    />
                  </div>
                </div>
              )}

              {/* STEP 5: Review & Quotation */}
              {step === 5 && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1220]">
                      5. Review &amp; Confirm Request
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">
                      Check your details before submitting. No online payment is charged at this step.
                    </p>
                  </div>

                  <div className="divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0] bg-white text-xs sm:text-sm">
                    <div className="p-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[#64748B] text-xs">Vehicle &amp; Hardware</div>
                        <div className="font-semibold text-[#0B1220] mt-0.5">
                          {product.name} ({vehicleCategory})
                        </div>
                        <div className="font-mono text-xs text-[#64748B] mt-0.5">
                          {vehicleReg || 'Reg TBC'} {vehicleMakeModel ? `• ${vehicleMakeModel}` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="p-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[#64748B] text-xs">Package &amp; Subscription</div>
                        <div className="font-semibold text-[#0B1220] mt-0.5">{activePkg.label}</div>
                        <div className="text-xs text-[#64748B] mt-0.5">
                          One-time: £{activePkg.price.toFixed(2)} inc VAT • Recurring: {activePkg.recurringNote}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="p-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[#64748B] text-xs">
                          {product.installRequired ? 'Installation Appointment' : 'Fulfilment Mode'}
                        </div>
                        <div className="font-semibold text-[#0B1220] mt-0.5">
                          {isOutOfStock
                            ? 'Out-of-Stock Availability Enquiry'
                            : requestKind === 'ENQUIRY'
                            ? 'Quotation Enquiry (Payment Pending)'
                            : product.installRequired
                            ? `${slotDate} at ${slotTime}`
                            : 'Self-Install Order Request (Payment Pending)'}
                        </div>
                        {(postcode || addressLine) && (
                          <div className="text-xs text-[#64748B] mt-0.5">
                            {postcode} {addressLine ? `• ${addressLine}` : ''}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="p-4 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[#64748B] text-xs">Customer Details</div>
                        <div className="font-semibold text-[#0B1220] mt-0.5">{name}</div>
                        <div className="text-xs text-[#64748B] mt-0.5">
                          {email} • {phone} ({channel})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(4)}
                        className="text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Confirmation & Tracking */}
              {step === 6 && (createdBooking || createdQuoteId) && (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-[#ECFDF5] border border-emerald-200 p-5 flex items-start gap-3.5">
                    <CheckCircle2 className="w-6 h-6 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0B1220]">
                        {createdBooking
                          ? 'Booking Request Recorded (Payment Pending)'
                          : 'Quotation Request Recorded'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#1E293B] mt-1">
                        {createdBooking
                          ? 'Your stock unit and slot request have been logged. Payment remains pending until checkout/staff confirmation.'
                          : 'Your enquiry has been logged for specialist review.'}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs">
                    {createdBooking && (
                      <>
                        <div>
                          <dt className="text-[#64748B]">Booking Reference</dt>
                          <dd className="font-mono font-bold text-sm text-[#0B1220]">{createdBooking.bookingId}</dd>
                        </div>
                        <div>
                          <dt className="text-[#64748B]">Quotation Reference</dt>
                          <dd className="font-mono font-bold text-sm text-[#0B1220]">{createdBooking.quoteId}</dd>
                        </div>
                        {product.installRequired && (
                          <div>
                            <dt className="text-[#64748B]">Requested Appointment</dt>
                            <dd className="font-mono font-semibold text-[#0B1220]">
                              {slotDate} {slotTime}
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-[#64748B]">Order Status</dt>
                          <dd className="font-semibold text-[#92400E]">Pending Payment</dd>
                        </div>
                      </>
                    )}
                    {createdQuoteId && !createdBooking && (
                      <div>
                        <dt className="text-[#64748B]">Quotation Reference</dt>
                        <dd className="font-mono font-bold text-sm text-[#0B1220]">{createdQuoteId}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-xs text-[#64748B] flex items-start gap-2">
                    <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      Automated email/SMS notifications are currently logged-only (external delivery pending DEC-07).
                      Save your reference number above or open your secure quotation link below.
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {(createdBooking?.quoteId || createdQuoteId) && (
                      <Link
                        href={`/quote/${createdBooking?.quoteId || createdQuoteId}${
                          createdAccessToken ? `?token=${encodeURIComponent(createdAccessToken)}` : ''
                        }`}
                        onClick={onClose}
                        className="min-h-[44px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                      >
                        View Quotation <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    )}
                    {createdBooking && (
                      <Link
                        href={`/track?bookingId=${encodeURIComponent(createdBooking.bookingId)}${
                          createdAccessToken ? `&token=${encodeURIComponent(createdAccessToken)}` : ''
                        }`}
                        onClick={onClose}
                        className="min-h-[44px] px-5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#0B1220] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
                      >
                        Track Booking
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[44px] px-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs sm:text-sm font-semibold text-[#1E293B]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop Sticky Summary Sidebar */}
            <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-0">
              <BookingSummarySidebar
                product={product}
                activePkg={activePkg}
                isOutOfStock={isOutOfStock}
                slotDate={slotDate}
                slotTime={slotTime}
                postcode={postcode}
              />
            </div>
          </div>
        </div>

        {/* Sticky Bottom Navigation Bar (Steps 1–5) */}
        {step < 6 && (
          <div className="px-5 sm:px-6 py-3.5 border-t border-[#E2E8F0] bg-white flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleBack}
                className="min-h-[44px] px-4 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs sm:text-sm font-semibold text-[#0B1220] inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs sm:text-sm font-semibold text-[#64748B]"
              >
                Cancel
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[44px] px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                Continue <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || Boolean(createdBooking || createdQuoteId)}
                onClick={handleSubmit}
                className="min-h-[44px] px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50 transition-colors"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {submitting
                  ? 'Submitting...'
                  : priceNotice
                  ? 'Confirm Updated Total'
                  : requestKind === 'BOOK' && isAvailable
                  ? 'Confirm Booking Request'
                  : 'Submit Quotation Enquiry'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
