import React from 'react';
import { MapPin, Clock, ShieldCheck, Car, Coffee, Sparkles, Navigation, Calendar } from 'lucide-react';
import { BRADFORD_DETAILS } from '../../data/inventoryData';

export const BradfordFlagship = ({ onOpenInterestModal }) => {
  return (
    <section id="bradford" className="py-24 bg-[#08363A] border-t border-[#0D4E52]/40 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#0D4E52]/40 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#F26A21]/10 mb-3">
              <MapPin className="w-3.5 h-3.5" />
              THE BEATING HEART OF V12 CARFÉ
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F6F1E8] tracking-tight">
              BRADFORD <span className="text-[#F26A21]">FLAGSHIP HUB.</span>
            </h2>
            <p className="text-white/75 text-base sm:text-lg mt-3 max-w-2xl">
              174 Westgate, Bradford, BD1 2RN, where world-class supercar culture meets artisanal specialty coffee and late-night dessert craftsmanship.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onOpenInterestModal('viewing')}
              className="btn-v12-primary text-xs py-3 px-6"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Showroom Viewing</span>
            </button>
            <a
              href="https://maps.google.com/?q=174+Westgate+Bradford+BD1+2RN"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-v12-secondary text-xs py-3 px-5"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions</span>
            </a>
          </div>
        </div>

        {/* Feature Grid: Split 50/50 Layout (The Cars Cafe & Pharoah Group Style) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          
          {/* Left Column: Visual Showcase */}
          <div className="lg:col-span-7 relative group rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <img
              src="/assets/images/bradford-supercars.jpg"
              alt="V12 Carfé Bradford Flagship Supercar Showroom"
              className="w-full h-[460px] object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08363A] via-black/30 to-transparent" />
            
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <span className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-black/60 backdrop-blur-md mb-2">
                  WESTGATE AUTOMOTIVE SANCTUARY
                </span>
                <h3 className="text-2xl font-bold text-[#F6F1E8]">174 Westgate Showroom Floor</h3>
                <p className="text-xs text-white/75">Indoor Supercar Consignment Bay &amp; VIP Viewing Lounge</p>
              </div>

              <div className="hidden sm:block text-right">
                <span className="text-xs uppercase tracking-wider text-white/60">Visiting Hours</span>
                <p className="text-sm font-bold text-[#F6F1E8]">8:00 AM to 2:00 AM DAILY</p>
              </div>
            </div>
          </div>

          {/* Right Column: Bradford Flagship Story & Key Pillars */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border-white/10 space-y-6">
              
              <div>
                <h3 className="text-xl font-bold text-[#F6F1E8] mb-2">
                  The Epicentre of UK Supercar Culture
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">
                  Bradford is recognized nationwide as the beating heart of exotic automotive passion. V12 Carfé gives this vibrant community a high-end luxury gathering spot, combining an authentic exotic car showroom with high-octane artisan dining.
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                {BRADFORD_DETAILS.amenities.map((amenity, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-white/85">
                    <ShieldCheck className="w-4 h-4 text-[#F26A21] flex-shrink-0 mt-0.5" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>

              {/* Operating Badge */}
              <div className="p-4 rounded-xl bg-[#0D4E52]/20 border border-[#0D4E52]/40 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F26A21]">
                    LATE-NIGHT DESTINATION
                  </span>
                  <p className="text-xs text-white/80">Dine in or meet until 2:00 AM every night</p>
                </div>
                <Clock className="w-5 h-5 text-[#F6F1E8]" />
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
