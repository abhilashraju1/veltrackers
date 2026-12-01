import React from 'react';
import { Car, Coffee, Trophy, ArrowRight, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

export const ThreeVerticals = ({ onOpenInterestModal }) => {
  const verticals = [
    {
      id: 'coffee-desserts',
      number: '01',
      title: 'Artisan Coffee & 104 Desserts',
      subtitle: 'High-Volume Kitchen Open Daily Until 2:00 AM',
      description: '104 precision-crafted dessert creations spanning Kunafa, Waffle Balls, Matilda Cakes, and slow-brewed Bradford Karak Chai.',
      image: '/assets/images/desserts-coffee.jpg',
      badge: 'CORE HIGH-MARGIN PRODUCT',
      highlights: [
        '104 handcrafted menu items across 11 indulgent categories',
        'Late-night operating hours (5:00 PM to 2:00 AM)',
        'V12 speed-to-flavour culinary pairings',
        '68% to 74% gross margin hospitality economics'
      ],
      primaryCta: 'Explore 104 Menu Items',
      primaryAction: '#menu-explorer',
      secondaryCta: 'Visit Bradford Flagship',
      secondaryType: 'visit'
    },
    {
      id: 'supercars',
      number: '02',
      title: 'Exotic Supercar Gallery & Atmosphere',
      subtitle: 'Museum-Grade Multi-Million Pound Display Floor',
      description: 'Live physical showcase at 174 Westgate, Bradford featuring rotating iconic hypercars from Ferrari, Lamborghini, McLaren, and Porsche.',
      image: '/assets/images/bradford-supercars.jpg',
      badge: 'EXPERIENTIAL DINING BACKDROP',
      highlights: [
        'Naturally aspirated V12 & hypercar centerpieces',
        'Immersive automotive dining & late-night social lounge',
        'Front-of-house VIP exotic parking display',
        'Unmatched footfall and social media virality'
      ],
      primaryCta: 'View Supercar Gallery',
      primaryAction: '#supercar-gallery',
      secondaryCta: 'Book Table / Booth',
      secondaryType: 'viewing'
    },
    {
      id: 'diecast',
      number: '03',
      title: 'Collector Diecast Scale Boutique',
      subtitle: '1:18, 1:24 & 1:64 Precision Showcases',
      description: 'Illuminated glass display cases inside the Bradford shop featuring limited-edition collector models from AutoArt, BBR, and Minichamps.',
      image: '/assets/images/diecast-models.jpg',
      badge: 'EXCLUSIVE RETAIL MERCHANDISE',
      highlights: [
        'Museum-grade 1:18 scale models with opening parts',
        'Numbered limited editions (e.g. 250 units worldwide)',
        'Take-home retail purchase inside the cafe shop',
        'High average customer transaction value'
      ],
      primaryCta: 'Browse Diecast Gallery',
      primaryAction: '#diecast-showcase',
      secondaryCta: 'Reserve In-Store',
      secondaryType: 'diecast'
    }
  ];

  return (
    <section id="retail-pillars" className="py-24 bg-[#08363A] border-t border-[#0D4E52]/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#F26A21]/10 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            THE V12 HOSPITALITY &amp; LIFESTYLE ECOSYSTEM
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#F6F1E8] tracking-tight">
            3 HIGH-MARGIN VERTICALS. <br />
            <span className="text-[#F26A21]">ONE ICONIC FLAGSHIP ROOF.</span>
          </h2>
          <p className="text-white/75 text-base sm:text-lg mt-4 leading-relaxed">
            Patrons discover our artisanal desserts and coffee, immerse themselves in the supercar gallery atmosphere, and take home collector diecast models. This 3-in-1 hybrid model powers extraordinary franchise profitability.
          </p>
        </div>

        {/* 3 Columns Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {verticals.map((v) => (
            <div
              key={v.id}
              className="glass-panel-teal rounded-2xl overflow-hidden border border-[#0D4E52] hover:border-[#F26A21] transition-all duration-300 flex flex-col group hover:-translate-y-1.5 shadow-xl"
            >
              {/* Image Banner */}
              <div className="relative h-60 overflow-hidden">
                <img
                  src={v.image}
                  alt={v.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121519] via-black/40 to-transparent" />
                
                {/* Number & Badge */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="text-xs font-black tracking-widest text-[#F26A21] bg-black/60 px-2.5 py-1 rounded backdrop-blur-md border border-white/10">
                    VERTICAL {v.number}
                  </span>
                  <span className="text-[10px] font-bold tracking-wider text-white/90 bg-[#0D4E52]/80 px-2.5 py-1 rounded backdrop-blur-md">
                    {v.badge}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-xl font-bold text-[#F6F1E8] group-hover:text-[#F26A21] transition-colors">
                    {v.title}
                  </h3>
                  <p className="text-xs text-white/70">{v.subtitle}</p>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-6">
                <p className="text-sm text-white/75 leading-relaxed">
                  {v.description}
                </p>

                {/* Highlights */}
                <div className="space-y-2.5 pt-4 border-t border-white/10">
                  {v.highlights.map((h, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-white/80">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#F26A21] flex-shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-white/10 flex flex-col gap-2.5">
                  <a
                    href={v.primaryAction}
                    className="btn-v12-primary text-xs py-3 w-full text-center"
                  >
                    <span>{v.primaryCta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => onOpenInterestModal(v.secondaryType)}
                    className="btn-v12-secondary text-xs py-2.5 w-full text-center"
                  >
                    <span>{v.secondaryCta}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Commercial Advantage Banner for Franchisees */}
        <div className="mt-16 glass-panel-teal rounded-2xl p-6 sm:p-8 border-[#0D4E52]/50 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center lg:text-left">
            <span className="text-xs font-bold tracking-wider uppercase text-[#F26A21]">
              THE FRANCHISE ADVANTAGE
            </span>
            <h4 className="text-xl font-bold text-[#F6F1E8]">
              Why sell 1 product when a V12 Carfé store drives 3 high-margin revenue streams?
            </h4>
            <p className="text-xs text-white/70 max-w-2xl">
              Morning and afternoon coffee volume, evening and late-night (2:00 AM) dessert crowds, plus year-round collector diecast scale sales and unforgettable automotive experiential dining.
            </p>
          </div>
          <button
            onClick={() => onOpenInterestModal('franchise')}
            className="btn-v12-primary text-xs py-3 px-6 whitespace-nowrap flex-shrink-0"
          >
            <span>Franchise Investment Matrix</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
