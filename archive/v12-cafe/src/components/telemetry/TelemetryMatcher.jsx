import React, { useState } from 'react';
import { Gauge, Flame, Sparkles, Zap, Coffee, ArrowRight } from 'lucide-react';
import { useEngineAudio } from '../../hooks/useEngineAudio';

export const TelemetryMatcher = ({ onSelectCategory }) => {
  const [speed, setSpeed] = useState(75);
  const { revEngine } = useEngineAudio();

  const getTierData = (mph) => {
    if (mph < 60) {
      return {
        mode: 'TOURING MODE ( to  MPH)',
        color: '#0D4E52',
        border: 'border-[#0D4E52]',
        badgeBg: 'bg-[#0D4E52]/20',
        title: 'Smooth Crusing & High-Octane Warmups',
        description: 'Perfect for morning drive meets and afternoon pitstops. Delicate balance, aromatic precision, and low-viscosity satisfaction.',
        pairings: [
          'V12 Nitro Cold Brew Espresso',
          'Slow-Brewed Bradford Karak Chai',
          'Pistachio Cream Iced Ceremonial Matcha',
          'Tres Leches Saffron Milk Cake',
          'Classic French Crepes with Lemon & Sugar'
        ],
        targetCategory: 'milk-cake'
      };
    } else if (mph < 140) {
      return {
        mode: 'TRACK EDITION ( to  MPH)',
        color: '#E7D8C8',
        border: 'border-[#E7D8C8]/40',
        badgeBg: 'bg-[#E7D8C8]/10',
        title: 'Apex Acceleration & Warm Indulgence',
        description: 'Engineered for optimal torque. Golden waffle crispness, bubbling cookie dough skillets, and velvety Belgian chocolate layers.',
        pairings: [
          'Nutella Dream & Pistachio Royale Waffle Balls',
          'Lotus Biscoff Lava Cookie Dough',
          'Glazed Golden Butter Croffles',
          'Belgian Strawberry Waffle Stack',
          'V12 Grand Prix Signature Sundae'
        ],
        targetCategory: 'waffle-balls'
      };
    } else {
      return {
        mode: 'HYPERCAR REDLINE ( to + MPH)',
        color: '#F26A21',
        border: 'border-[#F26A21]',
        badgeBg: 'bg-[#F26A21]/20',
        title: 'Maximum G-Force & Theatrical Desserts',
        description: 'Pure redline madness. Hot molten lava centers, sizzling iron skillets, authentic Turkish Kunafa melts, and 4-layer chocolate monoliths.',
        pairings: [
          'The Royal Pistachio Kunafa Cheese Melt',
          'The 4-Layer Matilda Chocolate Cake',
          'Sizzling Iron Skillet Triple Fudge Brownie',
          'V12 8,500 RPM Redline Platter',
          'Molten Chocolate Lava Dome with Vanilla Gelato'
        ],
        targetCategory: 'pitstop-specials'
      };
    }
  };

  const currentTier = getTierData(speed);

  const handleSliderChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setSpeed(val);
    if (val % 35 === 0) {
      revEngine(2000 + (val / 220) * 6500);
    }
  };

  return (
    <section id="telemetry" className="py-24 bg-[#08363A] border-t border-[#0D4E52]/50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="auto-badge text-[#F26A21] border-[#F26A21]/40 bg-[#F26A21]/15 mb-3">
            <Gauge className="w-3.5 h-3.5" />
            V12 SPEED-TO-FLAVOUR TELEMETRY
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            MATCH YOUR SPEED TO <span className="text-[#F26A21]">THE FLAVOUR.</span>
          </h2>
          <p className="text-white/85 text-base sm:text-lg mt-3">
            Slide the throttle below to accelerate through our dessert spectrum, from smooth Touring sips to Hypercar Redline confections.
          </p>
        </div>

        {/* Interactive Telemetry Box */}
        <div className="glass-panel p-6 sm:p-10 rounded-3xl border-white/20 max-w-4xl mx-auto shadow-2xl">
          
          {/* Speed Throttle Slider */}
          <div className="space-y-4 mb-10">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white/40">0 MPH // IDLE</span>
              <span className="text-sm font-bold text-[#F26A21] flex items-center gap-1.5">
                <Gauge className="w-4 h-4" />
                CURRENT SPEED: {speed} MPH
              </span>
              <span className="text-white/40">220+ MPH // REDLINE</span>
            </div>

            <input
              type="range"
              min="10"
              max="220"
              step="5"
              value={speed}
              onChange={handleSliderChange}
              className="w-full h-3 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#F26A21]"
              aria-label="Adjust speed telemetry"
            />

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold tracking-wider uppercase">
              <button
                onClick={() => { setSpeed(35); revEngine(3000); }}
                className={`py-2 rounded-lg border transition-all ${speed < 60 ? 'bg-[#0D4E52]/30 border-[#0D4E52] text-[#F6F1E8]' : 'border-white/5 text-white/40 hover:text-white'}`}
              >
                Touring (0-60)
              </button>
              <button
                onClick={() => { setSpeed(100); revEngine(5500); }}
                className={`py-2 rounded-lg border transition-all ${speed >= 60 && speed < 140 ? 'bg-[#E7D8C8]/20 border-[#E7D8C8]/40 text-[#E7D8C8]' : 'border-white/5 text-white/40 hover:text-white'}`}
              >
                Track (60-140)
              </button>
              <button
                onClick={() => { setSpeed(195); revEngine(8400); }}
                className={`py-2 rounded-lg border transition-all ${speed >= 140 ? 'bg-[#F26A21]/30 border-[#F26A21] text-[#F26A21]' : 'border-white/5 text-white/40 hover:text-white'}`}
              >
                Hypercar (140-220+)
              </button>
            </div>
          </div>

          {/* Dynamic Tier Result Card */}
          <div className={`p-6 sm:p-8 rounded-2xl border ${currentTier.border} bg-white/[0.02] transition-all duration-300`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <span className={`text-xs font-bold tracking-widest px-3 py-1 rounded-full uppercase ${currentTier.badgeBg} text-white`}>
                  {currentTier.mode}
                </span>
                <h3 className="text-2xl font-bold text-[#F6F1E8] mt-2">
                  {currentTier.title}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-3xl font-extrabold text-[#F6F1E8] font-heading">{speed}</span>
                <span className="text-xs text-white/50 block">MILES PER HOUR</span>
              </div>
            </div>

            <p className="text-sm text-white/70 my-5 leading-relaxed">
              {currentTier.description}
            </p>

            {/* Matched Items */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold tracking-wider uppercase text-white/40 block">
                ENGINEERED FLAVOUR PAIRINGS:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentTier.pairings.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2.5 rounded-lg bg-white/5 border border-white/5 text-xs text-white/90">
                    <Zap className="w-3.5 h-3.5 text-[#F26A21] flex-shrink-0" />
                    <span className="font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 flex justify-end">
              <a
                href="#menu-explorer"
                onClick={() => onSelectCategory && onSelectCategory(currentTier.targetCategory)}
                className="btn-v12-primary text-xs py-2.5 px-5"
              >
                <span>View in 104-Item Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
