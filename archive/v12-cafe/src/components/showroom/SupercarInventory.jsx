import React from 'react';
import { Car, Sparkles, MapPin, Calendar, Clock, ArrowRight, Utensils, Eye } from 'lucide-react';
import { SUPERCARS_GALLERY } from '../../data/inventoryData';

export const SupercarInventory = ({ onOpenInterestModal }) => {
  return (
    <section id="supercar-gallery" className="py-20 bg-[#08363A] border-t border-[#0D4E52]/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <div className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#F26A21]/10 mb-3">
              <Car className="w-3.5 h-3.5" />
              THE BRADFORD DINING ATMOSPHERE
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F6F1E8] tracking-tight">
              LIVE IN-HOUSE <span className="text-[#F26A21]">SUPERCAR GALLERY.</span>
            </h2>
            <p className="text-white/60 text-base sm:text-lg mt-3 max-w-2xl leading-relaxed">
              Dine alongside multi-million-pound automotive masterpieces. Our 174 Westgate flagship floor hosts a rotating curation of iconic hypercars, creating an electric late-night lounge atmosphere unlike any other dessert café in the UK.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#menu-explorer"
              className="btn-v12-primary text-xs py-3 px-6"
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>Explore 104 Desserts</span>
            </a>
            <button
              onClick={() => onOpenInterestModal('viewing')}
              className="btn-v12-secondary text-xs py-3 px-5"
            >
              <Calendar className="w-3.5 h-3.5 text-[#F26A21]" />
              <span>Book Table / Booth</span>
            </button>
          </div>
        </div>

        {/* Experiential Gallery Showcase (Zero Car Prices • 100% Atmosphere) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          {SUPERCARS_GALLERY.map((car) => (
            <div
              key={car.id}
              className="glass-panel rounded-2xl overflow-hidden border-white/10 hover:border-[#0D4E52] transition-all duration-300 flex flex-col group shadow-2xl"
            >
              {/* Image Preview with Atmospheric Glow */}
              <div className="relative h-64 sm:h-72 overflow-hidden bg-black">
                <img
                  src={car.image}
                  alt={car.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121519] via-transparent to-black/30" />
                
                {/* Badge & In-House Status */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-[#F26A21] bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                    {car.badge}
                  </span>
                  <span className="text-[11px] font-semibold text-white/90 bg-[#0D4E52]/90 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 border border-[#0D4E52]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" />
                    {car.status}
                  </span>
                </div>

                {/* Sound & Engine Profile Bar */}
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#E7D8C8]">Acoustic Profile</span>
                    <p className="text-sm font-bold text-[#F6F1E8] tracking-tight">{car.soundtrack}</p>
                  </div>
                  <span className="text-xs font-mono text-[#F26A21] bg-black/60 px-2 py-0.5 rounded">
                    174 WESTGATE RESIDENT
                  </span>
                </div>
              </div>

              {/* Gallery Information Card */}
              <div className="p-6 sm:p-7 space-y-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-2xl font-extrabold text-[#F6F1E8] mb-1 group-hover:text-[#F26A21] transition-colors">
                    {car.name}
                  </h3>
                  <p className="text-xs text-[#E7D8C8] font-mono tracking-wider">{car.engine}</p>
                  <p className="text-xs text-white/70 mt-2.5 leading-relaxed">{car.story}</p>
                </div>

                {/* Engineering Highlights */}
                <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/10 text-xs text-center">
                  <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-white/40 block text-[9px] uppercase font-bold">Output</span>
                    <span className="font-semibold text-white/90 text-[11px]">{car.power.split('//')[0]}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-white/40 block text-[9px] uppercase font-bold">0-62 MPH</span>
                    <span className="font-semibold text-white/90 text-[11px]">{car.acceleration.replace('0-62 MPH in ', '')}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-white/5 border border-white/5">
                    <span className="text-white/40 block text-[9px] uppercase font-bold">Top Speed</span>
                    <span className="font-semibold text-[#F26A21] text-[11px]">{car.topSpeed}</span>
                  </div>
                </div>

                {/* Dining Action */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onOpenInterestModal('viewing')}
                    className="btn-v12-primary text-xs py-2.5 w-full justify-center"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Experience Up-Close in Bradford</span>
                  </button>
                  <a
                    href="#menu-explorer"
                    className="btn-v12-secondary text-xs py-2.5 px-4 justify-center whitespace-nowrap"
                  >
                    <span>View Menu</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Late-Night Social Culture Callout (Cars + Coffee + Desserts in Stone Cream) */}
        <div className="stone-panel p-8 sm:p-10 rounded-3xl border border-[#0D4E52]/20 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="space-y-2 max-w-2xl text-[#121212]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase text-[#0D4E52] border border-[#0D4E52]/30 bg-[#0D4E52]/10">
              BRADFORD LATE-NIGHT DESTINATION
            </span>
            <h4 className="text-2xl sm:text-3xl font-black text-[#121212]">
              Good Coffee • Great Cars • Better People
            </h4>
            <p className="text-xs sm:text-sm text-[#121212]/80 leading-relaxed">
              Every evening until <strong>2:00 AM</strong>, V12 Carfé turns into Bradford’s most exciting social hub. Gather with friends for hot skillet cookie dough, artisan waffles, signature milk cakes, and specialty espresso with supercar exotics as your backdrop.
            </p>
          </div>
          <button
            onClick={() => onOpenInterestModal('viewing')}
            className="btn-v12-primary text-xs py-3.5 px-7 whitespace-nowrap flex-shrink-0"
          >
            <span>Plan Your Bradford Visit</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
