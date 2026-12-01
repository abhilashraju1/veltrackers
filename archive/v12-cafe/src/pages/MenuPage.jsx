import React, { useState } from 'react';
import { MenuExplorer } from '../components/menu/MenuExplorer';
import { TelemetryMatcher } from '../components/telemetry/TelemetryMatcher';
import { Utensils, Sparkles, Clock, MapPin } from 'lucide-react';

export const MenuPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');

  return (
    <div className="pb-20 bg-[#08363A]">
      {/* 104 Menu Explorer with Category Filters & Search */}
      <MenuExplorer selectedCategoryFromProp={selectedCategory} />

      {/* Speed-to-Flavour Telemetry Engine */}
      <div className="mt-8">
        <TelemetryMatcher onSelectCategory={(catId) => setSelectedCategory(catId)} />
      </div>
    </div>
  );
};
