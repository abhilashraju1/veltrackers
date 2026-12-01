import React from 'react';
import { MapPin, Clock, Mail, Phone, ExternalLink } from 'lucide-react';

export const TopUtilityBar = () => {
  return (
    <div className="bg-[#08363A] border-b border-[#0D4E52]/60 py-2 px-4 text-xs text-white/85">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2">
        {/* Left: Bradford Flagship Hub Badge */}
        <div className="flex items-center gap-4 flex-wrap justify-center">
          <div className="flex items-center gap-1.5 text-[#F6F1E8]">
            <span className="w-2 h-2 rounded-full bg-[#F26A21] animate-pulse"></span>
            <span className="font-bold tracking-wide text-[#F26A21]">FLAGSHIP HUB:</span>
            <span className="font-medium text-white/90">174 Westgate, Bradford, BD1 2RN</span>
          </div>
          <span className="hidden sm:inline text-white/20">•</span>
          <div className="flex items-center gap-1.5 text-white/70">
            <Clock className="w-3.5 h-3.5 text-[#0D4E52]" />
            <span>Open Daily: <strong className="text-white">8:00 AM to 2:00 AM</strong></span>
          </div>
          <span className="hidden xl:inline text-white/20">•</span>
          <span className="hidden xl:inline text-[#E7D8C8] font-semibold tracking-wider text-[11px]">
            GOOD COFFEE • GREAT CARS • BETTER PEOPLE
          </span>
        </div>


        {/* Right: Franchise Contact & Direct Phone */}
        <div className="flex items-center gap-4 text-white/60">
          <a
            href="mailto:franchise@v12carfe.co.uk"
            className="hover:text-[#F26A21] transition-colors flex items-center gap-1"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>franchise@v12carfe.co.uk</span>
          </a>
          <span className="hidden sm:inline text-white/20">•</span>
          <a
            href="tel:+441274912800"
            className="hover:text-[#F26A21] transition-colors flex items-center gap-1 font-semibold text-white/80"
          >
            <Phone className="w-3.5 h-3.5 text-[#F26A21]" />
            <span>+44 1274 912 800</span>
          </a>
        </div>
      </div>
    </div>
  );
};
