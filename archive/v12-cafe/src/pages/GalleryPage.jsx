import React from 'react';
import { SupercarInventory } from '../components/showroom/SupercarInventory';
import { DiecastShowcase } from '../components/diecast/DiecastShowcase';
import { Trophy, Car, Sparkles, MapPin, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const GalleryPage = ({ onOpenInterestModal }) => {
  return (
    <div className="pt-6 pb-20 bg-[#08363A]">
      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="auto-badge text-[#F26A21] border-[#F26A21]/30 bg-[#F26A21]/10">
            <Trophy className="w-3.5 h-3.5" />
            LIFESTYLE &amp; COLLECTIBLES
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-[#F6F1E8] tracking-tight">
            THE <span className="text-[#F26A21]">GALLERY.</span>
          </h1>
          <p className="text-white/70 text-base sm:text-lg leading-relaxed">
            Dine alongside legendary hypercars on our Bradford flagship display floor and collect museum-grade 1:18, 1:24, and 1:64 precision scale models from our in-store boutique.
          </p>
        </div>
      </div>

      {/* Supercar Gallery Showcase (Zero Car Prices) */}
      <SupercarInventory onOpenInterestModal={onOpenInterestModal} />

      {/* Diecast Scale Model Boutique */}
      <div className="mt-16">
        <DiecastShowcase onOpenInterestModal={onOpenInterestModal} />
      </div>

      {/* Next Step Callout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 text-center">
        <Link
          to="/menu"
          className="btn-v12-primary text-xs py-3.5 px-8 inline-flex items-center gap-2"
        >
          <span>Explore 104 Dessert Creations</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
