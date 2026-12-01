import React, { useState, useMemo } from 'react';
import { Search, Sparkles, Coffee } from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS } from '../../data/menuData';

export const MenuExplorer = ({ selectedCategoryFromProp }) => {
  const [activeCategory, setActiveCategory] = useState(selectedCategoryFromProp || 'all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter items dynamically based on category and search query
  const filteredItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <section id="menu-explorer" className="pt-6 sm:pt-8 pb-16 bg-gradient-to-b from-[#08363A] via-[#0A2E31] to-[#08363A] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header (Clean, Luxury, No Internal Developer Jargon) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#F26A21]/10 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              THE ARTISAN COLLECTION
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#F6F1E8] tracking-tight">
              OUR <span className="text-[#F26A21]">MENU.</span>
            </h1>
            <p className="text-white/75 text-base sm:text-lg mt-2 max-w-2xl">
              11 signature categories handcrafted daily at 174 Westgate, Bradford. Served fresh until 2:00 AM.
            </p>
          </div>

          {/* Instant Search Bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50" />
            <input
              type="text"
              aria-label="Search desserts and beverages"
              placeholder="Search desserts &amp; beverages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#08363A]/90 border border-[#0D4E52] text-xs text-white placeholder-white/50 focus:outline-none focus:border-[#F26A21] transition-colors shadow-inner"
            />
          </div>
        </div>

        {/* Clean Category Filter Pills (Deep Teal Glass + Vibrant Orange Active) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase whitespace-nowrap transition-all ${
              activeCategory === 'all'
                ? 'bg-[#F26A21] text-white shadow-lg shadow-[#F26A21]/30 border border-[#F26A21]'
                : 'bg-[#0D4E52]/40 text-[#F6F1E8] hover:bg-[#0D4E52]/70 hover:text-white border border-[#0D4E52]/70'
            }`}
          >
            All
          </button>
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#F26A21] text-white shadow-lg shadow-[#F26A21]/30 border border-[#F26A21]'
                  : 'bg-[#0D4E52]/40 text-[#F6F1E8] hover:bg-[#0D4E52]/70 hover:text-white border border-[#0D4E52]/70'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        {filteredItems.length === 0 ? (
          <div className="glass-panel p-12 rounded-2xl text-center text-white/60">
            <p>No menu items found matching "{searchQuery}". Try another keyword or category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="glass-panel p-4 sm:p-5 rounded-xl border border-[#0D4E52]/60 hover:border-[#F26A21] transition-all duration-200 flex flex-col justify-between group hover:-translate-y-1 shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-[#E7D8C8]">
                      {item.category.replace('-', ' ')}
                    </span>
                    <span className="text-[10px] font-bold text-[#F26A21] bg-[#F26A21]/15 px-2 py-0.5 rounded border border-[#F26A21]/30">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#F6F1E8] group-hover:text-[#F26A21] transition-colors leading-snug">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-[#0D4E52]/40 flex items-center justify-between text-[11px] text-white/60">
                  <span>Dine-In &amp; Takeaway</span>
                  <span className="text-[#E7D8C8] font-semibold group-hover:text-[#F26A21] transition-colors">174 Westgate</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Note */}
        <div className="mt-12 text-center text-xs text-white/50">
          Showing {filteredItems.length} handcrafted creations. Detailed dietary notes and bespoke pairings available at the Bradford counter.
        </div>

      </div>
    </section>
  );
};
