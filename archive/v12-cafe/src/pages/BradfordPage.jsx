import React from 'react';
import { BradfordFlagship } from '../components/bradford/BradfordFlagship';
import { MapPin, Clock, Phone, Mail, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';
import { BRADFORD_DETAILS } from '../data/inventoryData';

export const BradfordPage = ({ onOpenInterestModal }) => {
  return (
    <div className="pt-6 pb-20 bg-[#08363A]">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#F26A21]/10">
            <MapPin className="w-3.5 h-3.5" />
            FLAGSHIP HUB &amp; LOUNGE
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-[#F6F1E8] tracking-tight">
            174 <span className="text-[#F26A21]">WESTGATE.</span>
          </h1>
          <p className="text-white/70 text-base sm:text-lg leading-relaxed">
            The beating heart of V12 Carfé. A multi-storey automotive social sanctuary in Bradford, West Yorkshire open daily from 8:00 AM until 2:00 AM.
          </p>
        </div>
      </div>

      {/* Bradford Flagship Full Component */}
      <BradfordFlagship onOpenInterestModal={onOpenInterestModal} />

      {/* Quick Booking Callout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-2">
            <span className="auto-badge text-[#F26A21] border-[#F26A21]/30">
              RESERVATIONS &amp; GROUPS
            </span>
            <h3 className="text-2xl font-bold text-[#F6F1E8]">
              Visiting With a Car Club or Celebrating with Friends?
            </h3>
            <p className="text-xs sm:text-sm text-white/70 max-w-xl">
              Reserve our front VIP booths overlooking the supercar gallery floor or book our late-night lounge for private gatherings.
            </p>
          </div>
          <button
            onClick={() => onOpenInterestModal('booking')}
            className="btn-v12-primary text-xs py-3.5 px-7 whitespace-nowrap flex-shrink-0"
          >
            <span>Book Table / Booth</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
