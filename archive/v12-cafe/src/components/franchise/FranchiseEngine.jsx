import React, { useState } from 'react';
import { ShieldCheck, TrendingUp, Layers, CheckCircle2, ArrowRight, DollarSign, Award, Users, Store, Calculator, MapPin, Sparkles } from 'lucide-react';

export const FranchiseEngine = ({ onOpenInterestModal }) => {
  // Interactive Calculator State
  const [selectedTerritory, setSelectedTerritory] = useState('manchester');
  const [storeSqFt, setStoreSqFt] = useState(4000);

  const territories = [
    { id: 'london', name: 'London Central / Mayfair', multiplier: 1.45, demand: 'Ultra High' },
    { id: 'manchester', name: 'Manchester Flagship', multiplier: 1.15, demand: 'High' },
    { id: 'birmingham', name: 'Birmingham Bullring', multiplier: 1.1, demand: 'High' },
    { id: 'leeds', name: 'Leeds City Centre', multiplier: 1.05, demand: 'High' },
    { id: 'dubai', name: 'Dubai Autodrome / Marina', multiplier: 1.6, demand: 'Global Flagship' }
  ];

  const currentTerritoryObj = territories.find(t => t.id === selectedTerritory) || territories[1];

  // Dynamic Financial Calculations based on sq ft and territory multiplier
  const baseRate = storeSqFt / 4000;
  const mult = currentTerritoryObj.multiplier;

  const coffeeRevenue = Math.round(480000 * baseRate * mult);
  const dessertRevenue = Math.round(750000 * baseRate * mult);
  const diecastRevenue = Math.round(210000 * baseRate * mult);
  const galleryEventRevenue = Math.round(240000 * (storeSqFt >= 4000 ? 1.2 : 0.8) * mult);

  const totalGrossRevenue = coffeeRevenue + dessertRevenue + diecastRevenue + galleryEventRevenue;
  const estimatedNetProfit = Math.round(totalGrossRevenue * 0.28);
  const estimatedPaybackMonths = storeSqFt > 4500 ? 14 : 16;

  const franchisePillars = [
    {
      icon: Store,
      title: 'Turnkey Architectural Fit-Out',
      desc: 'Complete architectural blueprints, custom illuminated display bays for exotics, glass diecast museum cases, and high-efficiency dessert theatre kitchens.'
    },
    {
      icon: Award,
      title: 'V12 Barista & Dessert Academy',
      desc: 'Comprehensive 4-week intensive training covering espresso extraction, slow-brewed Karak chai perfection, and all 104 dessert presentation standards.'
    },
    {
      icon: Layers,
      title: 'Centralized Supply Chain & Roastery',
      desc: 'Exclusive access to our proprietary coffee bean blends, Belgian chocolate imports, and branded luxury packaging with bulk franchise discounts.'
    },
    {
      icon: TrendingUp,
      title: 'Supercar Gallery Brand Power',
      desc: 'Harness the national V12 exotic network for display vehicles, automotive brand tie-ins, and high-ticket private event hosting fees.'
    }
  ];

  return (
    <section id="franchise-calculator" className="pt-2 pb-20 bg-[#08363A] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 1. INTERACTIVE FRANCHISE ROI & TERRITORY CALCULATOR */}
        <div className="glass-panel-teal rounded-3xl p-6 sm:p-10 border-[#0D4E52]/60 shadow-2xl mb-16 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#F26A21]/15 mb-1.5">
                <Calculator className="w-3.5 h-3.5" />
                INTERACTIVE UNIT ECONOMICS MODEL
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F6F1E8]">
                Territory Revenue &amp; Payback Calculator
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xs text-white/60 block">Territory Demand Status</span>
              <span className="text-sm font-bold text-[#F26A21] uppercase tracking-wider">
                {currentTerritoryObj.demand}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8 items-center">
            
            {/* Left Column: Sliders & Territory Selection */}
            <div className="lg:col-span-6 space-y-6">
              
              {/* Territory Radio Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-2">
                  Select Target Flagship Territory:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {territories.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTerritory(t.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all ${
                        selectedTerritory === t.id
                          ? 'bg-[#F26A21] border-[#F26A21] text-white shadow-lg shadow-[#F26A21]/30'
                          : 'bg-[#0D4E52]/40 border-[#0D4E52]/70 text-[#F6F1E8] hover:bg-[#0D4E52]/80 hover:text-white'
                      }`}
                    >
                      {t.name.split('/')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Store Size Slider */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/70 font-semibold">Store Footprint Size:</span>
                  <span className="text-sm font-extrabold text-[#E7D8C8]">
                    {storeSqFt.toLocaleString()} SQ FT
                  </span>
                </div>
                <input
                  type="range"
                  min="2500"
                  max="6500"
                  step="500"
                  value={storeSqFt}
                  onChange={(e) => setStoreSqFt(parseInt(e.target.value, 10))}
                  className="w-full h-2.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#F26A21]"
                  aria-label="Adjust store footprint"
                />
                <div className="flex justify-between text-[11px] text-white/60">
                  <span>2,500 sq ft (Boutique Cafe)</span>
                  <span>4,000 sq ft (Standard Flagship)</span>
                  <span>6,500 sq ft (Supercar Lounge)</span>
                </div>
              </div>

              {/* Stream Breakdown Metrics (Deep Teal Card) */}
              <div className="p-4 rounded-xl bg-[#08363A]/90 border border-[#0D4E52] space-y-2 text-xs shadow-md">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E7D8C8] block mb-1">
                  Projected 3-Vertical Revenue Contribution:
                </span>
                <div className="flex justify-between text-white/80">
                  <span>☕ Specialty Coffee &amp; Drinks</span>
                  <strong className="text-white">£{coffeeRevenue.toLocaleString()}/yr</strong>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>🍰 104 Handcrafted Desserts (open to 2:00 AM)</span>
                  <strong className="text-[#F26A21]">£{dessertRevenue.toLocaleString()}/yr</strong>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>🏆 Collector Diecast Model Retail</span>
                  <strong className="text-white">£{diecastRevenue.toLocaleString()}/yr</strong>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>🏎️ Supercar Gallery &amp; Event Hosting</span>
                  <strong className="text-[#E7D8C8]">£{galleryEventRevenue.toLocaleString()}/yr</strong>
                </div>
              </div>

            </div>

            {/* Right Column: Output Summary Card */}
            <div className="lg:col-span-6 flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-[#0A2E31]/95 border border-[#0D4E52] shadow-2xl space-y-6">
              
              <div className="space-y-4">
                <span className="text-[11px] uppercase tracking-widest font-mono text-[#E7D8C8] block font-semibold">
                  FINANCIAL PROJECTIONS // {currentTerritoryObj.name.toUpperCase()}
                </span>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#08363A] border border-[#0D4E52]">
                    <span className="text-[10px] uppercase font-bold text-white/60 block">Annual Turnover</span>
                    <span className="text-2xl sm:text-3xl font-black text-[#F6F1E8] font-heading">
                      £{(totalGrossRevenue / 1000000).toFixed(2)}M
                    </span>
                    <span className="text-[10px] text-white/50 block mt-1">£{totalGrossRevenue.toLocaleString()} Gross</span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#0D4E52]/40 border border-[#0D4E52]">
                    <span className="text-[10px] uppercase font-bold text-[#F26A21] block">Net Operating Profit</span>
                    <span className="text-2xl sm:text-3xl font-black text-[#F26A21] font-heading">
                      £{estimatedNetProfit.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-white/70 block mt-1">~28% EBITDA Margin</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#08363A] border border-[#0D4E52] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-white/60 block text-[10px] uppercase font-bold">Estimated Payback Horizon</span>
                    <span className="text-base font-bold text-[#E7D8C8]">{estimatedPaybackMonths} Months</span>
                  </div>
                  <span className="text-[10px] font-mono text-[#F26A21] bg-[#F26A21]/10 px-2.5 py-1 rounded border border-[#F26A21]/30 font-bold">
                    FAST ROI PROVEN
                  </span>
                </div>
              </div>

              <button
                onClick={() => onOpenInterestModal('franchise')}
                className="w-full btn-v12-primary text-xs py-3.5 justify-center"
              >
                <span>Reserve {currentTerritoryObj.name.split('/')[0]} &amp; Request Prospectus</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>

          </div>
        </div>

        {/* 2. Commercial Comparison Table in Stone Cream (#E7D8C8) with Charcoal Black (#121212) */}
        <div className="rounded-2xl overflow-hidden border border-[#0D4E52]/20 mb-16 shadow-2xl bg-[#E7D8C8] text-[#121212]">
          <div className="p-6 bg-[#D6C5B3]/40 border-b border-[#121212]/15 flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#121212]">Commercial Unit Economics Comparison</h3>
            <span className="text-xs uppercase font-mono text-[#0D4E52] font-bold">PROVEN AT 174 WESTGATE BRADFORD</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#121212]/15 bg-[#D6C5B3]/25 text-[#121212]/70 text-[11px] uppercase tracking-wider">
                  <th className="p-4 sm:p-5">Commercial Metric</th>
                  <th className="p-4 sm:p-5 text-[#0D4E52] font-extrabold bg-[#0D4E52]/10">V12 Carfé Model</th>
                  <th className="p-4 sm:p-5 text-[#121212]/60">Standard Coffee Shop</th>
                  <th className="p-4 sm:p-5 text-[#121212]/60">Standard Dessert Parlour</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#121212]/10 text-[#121212]/80">
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-[#121212]">Revenue Streams</td>
                  <td className="p-4 sm:p-5 font-bold text-[#0D4E52] bg-[#0D4E52]/10">3 (Coffee &amp; Desserts + Gallery + Diecast)</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">1 (Beverages only)</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">1 (Desserts only)</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-[#121212]">Operating Window</td>
                  <td className="p-4 sm:p-5 font-bold text-[#0D4E52] bg-[#0D4E52]/10">8:00 AM to 2:00 AM (18 Hours)</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">7:00 AM to 4:00 PM (9 Hours)</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">5:00 PM to 11:00 PM (6 Hours)</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-[#121212]">Average Ticket Size</td>
                  <td className="p-4 sm:p-5 font-bold text-[#0D4E52] bg-[#0D4E52]/10">£14 to £28 (Dessert/Cafe) + £250 (Diecast)</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">£4 to £6</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">£9 to £12</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-[#121212]">Experiential Draw</td>
                  <td className="p-4 sm:p-5 font-bold text-[#0D4E52] bg-[#0D4E52]/10">In-House Supercar Display &amp; Car Meets</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">None (Commuter takeaway)</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">Standard booth seating</td>
                </tr>
                <tr>
                  <td className="p-4 sm:p-5 font-bold text-[#121212]">Community Viral Pull</td>
                  <td className="p-4 sm:p-5 font-bold text-[#0D4E52] bg-[#0D4E52]/10">Organic Car Meets &amp; Late-Night Enthusiasts</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">Low / Commuter</td>
                  <td className="p-4 sm:p-5 text-[#121212]/70">Moderate / Evening only</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. Turnkey Support 4-Pillar Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {franchisePillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div key={idx} className="glass-panel-teal p-6 rounded-xl border border-[#0D4E52] space-y-3 shadow-lg">
                <div className="w-10 h-10 rounded-lg bg-[#0D4E52]/40 border border-[#0D4E52] flex items-center justify-center text-[#F6F1E8]">
                  <Icon className="w-5 h-5 text-[#F26A21]" />
                </div>
                <h4 className="text-base font-bold text-[#F6F1E8]">{p.title}</h4>
                <p className="text-xs text-white/80 leading-relaxed">{p.desc}</p>
              </div>
            );
          })}
        </div>

        {/* 4. Conversion Card */}
        <div className="glass-panel-teal rounded-3xl p-8 sm:p-12 border-[#0D4E52] text-center max-w-4xl mx-auto shadow-2xl space-y-6">
          <span className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#08363A]/80">
            NOW ACCEPTING UK &amp; INTERNATIONAL APPLICANTS
          </span>
          <h3 className="text-2xl sm:text-4xl font-extrabold text-[#F6F1E8]">
            Take Pole Position in Your Territory.
          </h3>
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto leading-relaxed">
            Territories are strictly limited to one flagship per metropolitan area. Fill out our investor qualification intake to review our commercial prospectus.
          </p>
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onOpenInterestModal('franchise')}
              className="btn-v12-primary text-sm py-4 px-8"
            >
              <span>Submit Franchise Application</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
