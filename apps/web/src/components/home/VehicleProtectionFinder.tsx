'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Car, Info, MapPin, ShieldCheck, Wrench } from 'lucide-react';

const UK_REG_REGEX = /^[A-Z0-9\s-]{2,10}$/;
const UK_POSTCODE_REGEX = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;

const VEHICLE_TYPES = [
  { value: 'cars', label: 'Car or Luxury 4x4 / SUV' },
  { value: 'vans', label: 'Van or Commercial Fleet' },
  { value: 'motorhomes', label: 'Motorhome or Caravan' },
  { value: 'plant-machinery', label: 'Plant, Trailer or Machinery' },
];

export function VehicleProtectionFinder() {
  const router = useRouter();
  const [reg, setReg] = useState('');
  const [postcode, setPostcode] = useState('');
  const [vehicleType, setVehicleType] = useState('cars');
  const [installPref, setInstallPref] = useState<'with' | 'without' | 'all'>('with');
  const [errors, setErrors] = useState<{ reg?: string; postcode?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedReg = reg.trim().toUpperCase();
    const trimmedPostcode = postcode.trim().toUpperCase();
    const nextErrors: { reg?: string; postcode?: string } = {};

    if (trimmedReg && !UK_REG_REGEX.test(trimmedReg)) {
      nextErrors.reg = 'Enter a valid UK registration (2–10 letters/numbers, e.g. BD23 KLP).';
    }

    if (installPref === 'with' && !trimmedPostcode) {
      nextErrors.postcode = 'Enter your installation postcode for fitted systems (e.g. BD9 4JB).';
    } else if (trimmedPostcode && !UK_POSTCODE_REGEX.test(trimmedPostcode)) {
      nextErrors.postcode = 'Enter a valid UK postcode format (e.g. BD9 4JB).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const params = new URLSearchParams();
    if (installPref !== 'all') params.set('install', installPref);
    if (trimmedReg) params.set('reg', trimmedReg);
    if (trimmedPostcode) params.set('postcode', trimmedPostcode);

    const qs = params.toString();
    router.push(`/vehicles/${vehicleType}${qs ? `?${qs}` : ''}`);
  };

  return (
    <section aria-labelledby="finder-heading" className="bg-[#F8FAFC] border-y border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB] mb-1">
                Vehicle Protection Finder
              </p>
              <h2 id="finder-heading" className="font-display text-xl sm:text-2xl font-bold text-[#0B1220]">
                Match tracking &amp; immobiliser hardware to your vehicle
              </h2>
            </div>
            <p className="inline-flex items-start gap-2 text-xs text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3.5 py-2.5 max-w-md">
              <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Automatic DVLA plate lookup is pending integration. Select your vehicle category and fitting
                preference to view compatible products.
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-start">
            {/* Registration Input */}
            <div className="lg:col-span-3">
              <label htmlFor="finder-reg" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                Vehicle Registration (Optional)
              </label>
              <div className="flex items-center h-11 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus-within:bg-white focus-within:border-[#2563EB] px-3">
                <span className="text-[10px] font-bold bg-[#2563EB] text-white px-1.5 py-0.5 rounded mr-2 shrink-0">
                  UK
                </span>
                <input
                  id="finder-reg"
                  type="text"
                  value={reg}
                  onChange={(e) => {
                    setReg(e.target.value.toUpperCase());
                    if (errors.reg) setErrors((prev) => ({ ...prev, reg: undefined }));
                  }}
                  placeholder="e.g. BD23 KLP"
                  aria-invalid={Boolean(errors.reg)}
                  aria-describedby={errors.reg ? 'finder-reg-error' : undefined}
                  className="w-full bg-transparent font-mono text-sm font-semibold text-[#0B1220] placeholder:text-[#64748B] uppercase outline-none"
                />
              </div>
              {errors.reg && (
                <p id="finder-reg-error" role="alert" className="mt-1.5 text-xs text-[#B91C1C]">
                  {errors.reg}
                </p>
              )}
            </div>

            {/* Postcode Input */}
            <div className="lg:col-span-3">
              <label htmlFor="finder-postcode" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                Installation Postcode {installPref === 'with' ? '(Required for fitting)' : '(Optional)'}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="finder-postcode"
                  type="text"
                  value={postcode}
                  onChange={(e) => {
                    setPostcode(e.target.value.toUpperCase());
                    if (errors.postcode) setErrors((prev) => ({ ...prev, postcode: undefined }));
                  }}
                  placeholder="e.g. BD9 4JB"
                  aria-invalid={Boolean(errors.postcode)}
                  aria-describedby={errors.postcode ? 'finder-postcode-error' : undefined}
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] font-mono text-sm font-semibold text-[#0B1220] placeholder:text-[#64748B] uppercase outline-none"
                />
              </div>
              {errors.postcode && (
                <p id="finder-postcode-error" role="alert" className="mt-1.5 text-xs text-[#B91C1C]">
                  {errors.postcode}
                </p>
              )}
            </div>

            {/* Vehicle Type Select */}
            <div className="lg:col-span-3">
              <label htmlFor="finder-vehicle-type" className="block text-xs font-semibold text-[#0B1220] mb-1.5">
                Vehicle Category
              </label>
              <div className="relative">
                <Car className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <select
                  id="finder-vehicle-type"
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#2563EB] text-sm font-medium text-[#0B1220] outline-none"
                >
                  {VEHICLE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Fitting Preference + Submit */}
            <div className="lg:col-span-3 flex flex-col gap-1.5">
              <label htmlFor="finder-install-pref" className="block text-xs font-semibold text-[#0B1220]">
                Installation Preference
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Wrench className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <select
                    id="finder-install-pref"
                    value={installPref}
                    onChange={(e) => {
                      const val = e.target.value as 'with' | 'without' | 'all';
                      setInstallPref(val);
                      if (val !== 'with' && errors.postcode) {
                        setErrors((prev) => ({ ...prev, postcode: undefined }));
                      }
                    }}
                    className="w-full h-11 pl-9 pr-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm font-medium text-[#0B1220] outline-none"
                  >
                    <option value="with">Fitted</option>
                    <option value="without">Self-Install</option>
                    <option value="all">Both</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  Find Trackers <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>

          <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
              Insurance-approved Thatcham S5 &amp; S7 options
            </span>
            <span>Bradford BD9 workshop &amp; UK mobile installation</span>
          </div>
        </div>
      </div>
    </section>
  );
}
