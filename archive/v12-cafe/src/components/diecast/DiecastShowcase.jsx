import React from 'react';
import { Trophy, CheckCircle, ArrowRight, ShieldCheck, Tag, ShoppingBag, Sparkles } from 'lucide-react';
import { DIECAST_INVENTORY } from '../../data/inventoryData';

export const DiecastShowcase = ({ onOpenInterestModal }) => {
  return (
    <section id="diecast-showcase" className="py-24 bg-[#E7D8C8] text-[#121212] border-t border-[#0D4E52]/20 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase text-[#0D4E52] border border-[#0D4E52]/30 bg-[#0D4E52]/10 mb-3">
              <Trophy className="w-3.5 h-3.5" />
              IN-STORE COLLECTOR GALLERY
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#121212] tracking-tight">
              PRECISION <span className="text-[#0D4E52]">DIECAST MODELS.</span>
            </h2>
            <p className="text-[#121212]/75 text-base sm:text-lg mt-3 max-w-2xl leading-relaxed">
              1:18, 1:24, and 1:64 scale masterpieces displayed in illuminated museum glass showcases inside 174 Westgate, Bradford. Available to inspect and acquire in-store.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onOpenInterestModal('diecast')}
              className="btn-v12-primary text-xs py-3 px-6"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Reserve Collector Model</span>
            </button>
          </div>
        </div>

        {/* Diecast Cards Grid with Soft Ivory White Cards on Stone Cream */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DIECAST_INVENTORY.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl overflow-hidden border border-[#121212]/10 hover:border-[#0D4E52] transition-all duration-300 flex flex-col group shadow-md hover:shadow-xl hover:-translate-y-1 bg-[#F6F1E8]"
            >
              {/* Product Image Plinth */}
              <div
                className="relative h-56 p-4 flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#E7D8C8]/50 to-[#F6F1E8] border-b border-[#121212]/10"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain transition-transform duration-700 group-hover:scale-110 drop-shadow-lg"
                />
                <span className="absolute top-3 left-3 text-[10px] font-bold tracking-wider text-white bg-[#0D4E52] px-2.5 py-0.5 rounded-full shadow-sm">
                  {item.badge}
                </span>
                <span className="absolute top-3 right-3 text-[10px] font-mono text-[#121212] bg-[#E7D8C8] px-2 py-0.5 rounded font-bold border border-[#121212]/15">
                  {item.scale}
                </span>
              </div>

              {/* Product Details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-base font-bold text-[#121212] group-hover:text-[#0D4E52] transition-colors leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-[11px] text-[#0D4E52] mt-1 font-semibold">{item.manufacturer}</p>
                </div>

                <div className="space-y-1.5 text-xs text-[#121212]/75 pt-2 border-t border-[#121212]/10">
                  <p className="text-[11px]"><strong className="text-[#121212]/50">Details:</strong> {item.features}</p>
                  <p className="text-[11px] text-[#0D4E52] font-semibold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-[#F26A21]" />
                    <span>{item.stock}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-[#121212]/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase text-[#121212]/50 block font-medium">In-Store Price</span>
                    <span className="text-lg font-black text-[#F26A21]">{item.price}</span>
                  </div>
                  <button
                    onClick={() => onOpenInterestModal('diecast')}
                    className="btn-v12-primary text-[11px] py-2 px-3.5"
                  >
                    <span>Reserve</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Deep Teal Exclusive Callout Banner */}
        <div className="mt-12 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-[#08363A] text-[#F6F1E8] border border-[#0D4E52] shadow-xl">
          <div className="space-y-1">
            <span className="text-xs font-bold tracking-wider uppercase text-[#E7D8C8] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#F26A21]" />
              BRADFORD SHOWROOM EXCLUSIVE
            </span>
            <h4 className="text-lg sm:text-xl font-bold text-[#F6F1E8]">
              Collect in person at 174 Westgate, Bradford
            </h4>
            <p className="text-xs text-white/80 max-w-xl leading-relaxed">
              Inspect build quality, opening engine bays, and authenticated packaging directly inside our glass display gallery while enjoying specialty coffee.
            </p>
          </div>
          <button
            onClick={() => onOpenInterestModal('diecast')}
            className="btn-v12-primary text-xs py-3 px-6 whitespace-nowrap flex-shrink-0"
          >
            <span>Reserve For In-Store Pickup</span>
          </button>
        </div>

      </div>
    </section>
  );
};
