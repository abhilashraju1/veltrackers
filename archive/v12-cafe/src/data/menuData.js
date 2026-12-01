// V12 CARFÉ • Complete 104 Menu Item Taxonomy (Headings Only as Specified)
// Sourced from Claude Artifact GbCf4rWU37x5V8tsnoUbRq

export const MENU_CATEGORIES = [
  { id: 'waffle-balls', name: 'Waffle Balls', icon: 'Sparkles', count: 12, speedTier: 'track' },
  { id: 'dutch-pancakes', name: 'Dutch Pancakes', icon: 'Flame', count: 10, speedTier: 'track' },
  { id: 'cookie-dough', name: 'Cookie Dough', icon: 'Cookie', count: 10, speedTier: 'track' },
  { id: 'waffles', name: 'Waffles', icon: 'Grid', count: 10, speedTier: 'track' },
  { id: 'crepes', name: 'Crepes', icon: 'Layers', count: 10, speedTier: 'track' },
  { id: 'croffles', name: 'Croffles', icon: 'Croissant', count: 8, speedTier: 'track' },
  { id: 'milk-cake', name: 'Milk Cake', icon: 'Milk', count: 8, speedTier: 'touring' },
  { id: 'brownies', name: 'Brownies', icon: 'Zap', count: 8, speedTier: 'hypercar' },
  { id: 'cheesecake', name: 'Cheesecake', icon: 'PieChart', count: 8, speedTier: 'track' },
  { id: 'sundaes', name: 'Sundaes', icon: 'IceCream', count: 10, speedTier: 'track' },
  { id: 'pitstop-specials', name: 'Pitstop Specials & Hot Desserts', icon: 'Trophy', count: 10, speedTier: 'hypercar' }
];

export const MENU_ITEMS = [
  // 1. WAFFLE BALLS (12 items)
  { id: 'wb-1', category: 'waffle-balls', title: 'The Original Waffle Balls', tag: 'Classic' },
  { id: 'wb-2', category: 'waffle-balls', title: 'Nutella Dream Waffle Balls', tag: 'Popular' },
  { id: 'wb-3', category: 'waffle-balls', title: 'Pistachio Royale Waffle Balls', tag: 'Signature' },
  { id: 'wb-4', category: 'waffle-balls', title: 'White Chocolate & Raspberry Waffle Balls', tag: 'Fruity' },
  { id: 'wb-5', category: 'waffle-balls', title: 'Lotus Biscoff Crunch Waffle Balls', tag: 'Bestseller' },
  { id: 'wb-6', category: 'waffle-balls', title: 'Belgian Milk Chocolate Waffle Balls', tag: 'Classic' },
  { id: 'wb-7', category: 'waffle-balls', title: 'Kinder Bueno Explosion Waffle Balls', tag: 'Signature' },
  { id: 'wb-8', category: 'waffle-balls', title: 'Salted Caramel Pretzel Waffle Balls', tag: 'Gourmet' },
  { id: 'wb-9', category: 'waffle-balls', title: 'Oreo Crush Waffle Balls', tag: 'Crunch' },
  { id: 'wb-10', category: 'waffle-balls', title: 'Ferrero Rocher Gold Waffle Balls', tag: 'Luxury' },
  { id: 'wb-11', category: 'waffle-balls', title: 'Matcha White Choc Waffle Balls', tag: 'Artisan' },
  { id: 'wb-12', category: 'waffle-balls', title: 'V12 Pitstop Mix Waffle Balls', tag: 'V12 Special' },

  // 2. DUTCH PANCAKES (10 items)
  { id: 'dp-1', category: 'dutch-pancakes', title: 'Classic Sugar & Lemon Dutch Pancakes', tag: 'Heritage' },
  { id: 'dp-2', category: 'dutch-pancakes', title: 'Belgian Chocolate Melt Dutch Pancakes', tag: 'Rich' },
  { id: 'dp-3', category: 'dutch-pancakes', title: 'Nutella & Fresh Strawberry Dutch Pancakes', tag: 'Bestseller' },
  { id: 'dp-4', category: 'dutch-pancakes', title: 'Lotus Biscoff Silk Dutch Pancakes', tag: 'Signature' },
  { id: 'dp-5', category: 'dutch-pancakes', title: 'Pistachio Cream Drizzle Dutch Pancakes', tag: 'Gourmet' },
  { id: 'dp-6', category: 'dutch-pancakes', title: 'Maple Syrup & Smoked Butter Dutch Pancakes', tag: 'Classic' },
  { id: 'dp-7', category: 'dutch-pancakes', title: 'White Chocolate Snow Dutch Pancakes', tag: 'Sweet' },
  { id: 'dp-8', category: 'dutch-pancakes', title: 'Banoffee Pie Dutch Pancakes', tag: 'Indulgent' },
  { id: 'dp-9', category: 'dutch-pancakes', title: 'Kinder Melt Dutch Pancakes', tag: 'Popular' },
  { id: 'dp-10', category: 'dutch-pancakes', title: 'V12 Grand Prix Dutch Pancakes', tag: 'V12 Special' },

  // 3. COOKIE DOUGH (10 items)
  { id: 'cd-1', category: 'cookie-dough', title: 'Milk Chocolate Chip Sizzler Cookie Dough', tag: 'Warm' },
  { id: 'cd-2', category: 'cookie-dough', title: 'White Chocolate Raspberry Cookie Dough', tag: 'Fruity' },
  { id: 'cd-3', category: 'cookie-dough', title: 'Triple Chocolate Fudge Cookie Dough', tag: 'Intense' },
  { id: 'cd-4', category: 'cookie-dough', title: 'Lotus Biscoff Lava Cookie Dough', tag: 'Bestseller' },
  { id: 'cd-5', category: 'cookie-dough', title: 'Nutella Stuffed Cookie Dough', tag: 'Signature' },
  { id: 'cd-6', category: 'cookie-dough', title: 'Kinder Bueno Stuffed Cookie Dough', tag: 'Popular' },
  { id: 'cd-7', category: 'cookie-dough', title: 'Salted Caramel Pecan Cookie Dough', tag: 'Gourmet' },
  { id: 'cd-8', category: 'cookie-dough', title: 'Red Velvet White Choc Cookie Dough', tag: 'Luxury' },
  { id: 'cd-9', category: 'cookie-dough', title: 'Oreo Smash Cookie Dough', tag: 'Crunch' },
  { id: 'cd-10', category: 'cookie-dough', title: 'V12 Twin-Turbo Skillet Cookie Dough', tag: 'V12 Special' },

  // 4. WAFFLES (10 items)
  { id: 'wf-1', category: 'waffles', title: 'Classic Belgian Golden Waffle', tag: 'Classic' },
  { id: 'wf-2', category: 'waffles', title: 'Nutella Strawberry Belgian Waffle', tag: 'Bestseller' },
  { id: 'wf-3', category: 'waffles', title: 'Kinder Bueno Crunch Waffle', tag: 'Signature' },
  { id: 'wf-4', category: 'waffles', title: 'Lotus Biscoff Avalanche Waffle', tag: 'Popular' },
  { id: 'wf-5', category: 'waffles', title: 'Pistachio Dream Waffle', tag: 'Gourmet' },
  { id: 'wf-6', category: 'waffles', title: 'White Choc & Raspberry Ripple Waffle', tag: 'Fruity' },
  { id: 'wf-7', category: 'waffles', title: 'Banoffee Caramel Waffle', tag: 'Classic' },
  { id: 'wf-8', category: 'waffles', title: 'Oreo Overload Waffle', tag: 'Crunch' },
  { id: 'wf-9', category: 'waffles', title: 'Ferrero Hazelnut Waffle', tag: 'Luxury' },
  { id: 'wf-10', category: 'waffles', title: 'V12 Horsepower Tower Waffle', tag: 'V12 Special' },

  // 5. CREPES (10 items)
  { id: 'cr-1', category: 'crepes', title: 'Traditional Sugar & Butter French Crepe', tag: 'French' },
  { id: 'cr-2', category: 'crepes', title: 'Nutella & Banana French Crepe', tag: 'Classic' },
  { id: 'cr-3', category: 'crepes', title: 'Belgian Chocolate & Strawberry Crepe', tag: 'Bestseller' },
  { id: 'cr-4', category: 'crepes', title: 'Lotus Biscoff Silk Crepe', tag: 'Signature' },
  { id: 'cr-5', category: 'crepes', title: 'Kinder Bueno Crepe Roll', tag: 'Popular' },
  { id: 'cr-6', category: 'crepes', title: 'Pistachio Royale Crepe', tag: 'Gourmet' },
  { id: 'cr-7', category: 'crepes', title: 'White Chocolate Berry Fold Crepe', tag: 'Fruity' },
  { id: 'cr-8', category: 'crepes', title: 'Salted Caramel Crunch Crepe', tag: 'Gourmet' },
  { id: 'cr-9', category: 'crepes', title: 'Oreo Cheesecake Crepe', tag: 'Fusion' },
  { id: 'cr-10', category: 'crepes', title: 'V12 Monoco Grand Luxe Crepe', tag: 'V12 Special' },

  // 6. CROFFLES (8 items)
  { id: 'cf-1', category: 'croffles', title: 'Glazed Golden Butter Croffle', tag: 'Crisp' },
  { id: 'cf-2', category: 'croffles', title: 'Nutella Drizzle Croffle', tag: 'Bestseller' },
  { id: 'cf-3', category: 'croffles', title: 'Lotus Biscoff Crunch Croffle', tag: 'Signature' },
  { id: 'cf-4', category: 'croffles', title: 'Pistachio Creme Croffle', tag: 'Gourmet' },
  { id: 'cf-5', category: 'croffles', title: 'White Choc Strawberry Croffle', tag: 'Fruity' },
  { id: 'cf-6', category: 'croffles', title: 'Kinder Bueno Melt Croffle', tag: 'Popular' },
  { id: 'cf-7', category: 'croffles', title: 'Cinnamon Brown Sugar Croffle', tag: 'Warm' },
  { id: 'cf-8', category: 'croffles', title: 'V12 Aero Dynamic Croffle Stack', tag: 'V12 Special' },

  // 7. MILK CAKE (8 items)
  { id: 'mc-1', category: 'milk-cake', title: 'Tres Leches Classic Milk Cake', tag: 'Classic' },
  { id: 'mc-2', category: 'milk-cake', title: 'Pistachio Rose Tres Leches', tag: 'Signature' },
  { id: 'mc-3', category: 'milk-cake', title: 'Lotus Biscoff Milk Cake', tag: 'Bestseller' },
  { id: 'mc-4', category: 'milk-cake', title: 'Saffron Royal Milk Cake', tag: 'Luxury' },
  { id: 'mc-5', category: 'milk-cake', title: 'Nutella Hazelnut Milk Cake', tag: 'Rich' },
  { id: 'mc-6', category: 'milk-cake', title: 'Spiced Karak Chai Milk Cake', tag: 'Bradford Special' },
  { id: 'mc-7', category: 'milk-cake', title: 'White Chocolate Mango Milk Cake', tag: 'Fruity' },
  { id: 'mc-8', category: 'milk-cake', title: 'V12 Redline Velvet Milk Cake', tag: 'V12 Special' },

  // 8. BROWNIES (8 items)
  { id: 'br-1', category: 'brownies', title: 'Sizzling Iron Skillet Brownie', tag: 'Sizzling' },
  { id: 'br-2', category: 'brownies', title: 'Nutella Fudge Lava Brownie', tag: 'Rich' },
  { id: 'br-3', category: 'brownies', title: 'Lotus Biscoff Stuffed Brownie', tag: 'Signature' },
  { id: 'br-4', category: 'brownies', title: 'Kinder Bueno Overload Brownie', tag: 'Bestseller' },
  { id: 'br-5', category: 'brownies', title: 'Salted Caramel Pecan Brownie', tag: 'Gourmet' },
  { id: 'br-6', category: 'brownies', title: 'Triple Chocolate Chunk Brownie', tag: 'Intense' },
  { id: 'br-7', category: 'brownies', title: 'Pistachio White Choc Brownie', tag: 'Gourmet' },
  { id: 'br-8', category: 'brownies', title: 'V12 Piston Fudge Monster Brownie', tag: 'V12 Special' },

  // 9. CHEESECAKE (8 items)
  { id: 'cc-1', category: 'cheesecake', title: 'New York Baked Classic Cheesecake', tag: 'Classic' },
  { id: 'cc-2', category: 'cheesecake', title: 'Lotus Biscoff Melt Cheesecake', tag: 'Bestseller' },
  { id: 'cc-3', category: 'cheesecake', title: 'San Sebastian Burnt Cheesecake', tag: 'Artisan' },
  { id: 'cc-4', category: 'cheesecake', title: 'Nutella Swirl Cheesecake', tag: 'Rich' },
  { id: 'cc-5', category: 'cheesecake', title: 'Pistachio Cream Cheesecake', tag: 'Signature' },
  { id: 'cc-6', category: 'cheesecake', title: 'Kinder Bueno Slice Cheesecake', tag: 'Popular' },
  { id: 'cc-7', category: 'cheesecake', title: 'White Choc & Raspberry Cheesecake', tag: 'Fruity' },
  { id: 'cc-8', category: 'cheesecake', title: 'V12 Carbon Black Velvet Cheesecake', tag: 'V12 Special' },

  // 10. SUNDAES (10 items)
  { id: 'su-1', category: 'sundaes', title: 'Classic Knickerbocker Glory', tag: 'Heritage' },
  { id: 'su-2', category: 'sundaes', title: 'V12 Grand Prix Signature Sundae', tag: 'Signature' },
  { id: 'su-3', category: 'sundaes', title: 'Lotus Biscoff Storm Sundae', tag: 'Bestseller' },
  { id: 'su-4', category: 'sundaes', title: 'Nutella Brownie Blast Sundae', tag: 'Rich' },
  { id: 'su-5', category: 'sundaes', title: 'Kinder Bueno Supreme Sundae', tag: 'Popular' },
  { id: 'su-6', category: 'sundaes', title: 'Pistachio Gelato Royale Sundae', tag: 'Gourmet' },
  { id: 'su-7', category: 'sundaes', title: 'Strawberry Shortcake Sundae', tag: 'Fruity' },
  { id: 'su-8', category: 'sundaes', title: 'Oreo Cookies & Cream Sundae', tag: 'Crunch' },
  { id: 'su-9', category: 'sundaes', title: 'Ferrero Gold Trophy Sundae', tag: 'Luxury' },
  { id: 'su-10', category: 'sundaes', title: 'V12 Podium Finish Freakshake Sundae', tag: 'V12 Special' },

  // 11. PITSTOP SPECIALS & HOT DESSERTS (10 items)
  { id: 'ps-1', category: 'pitstop-specials', title: 'The Royal Pistachio Kunafa Melt', tag: 'Flagship' },
  { id: 'ps-2', category: 'pitstop-specials', title: 'Nutella Chocolate Crisp Kunafa', tag: 'Signature' },
  { id: 'ps-3', category: 'pitstop-specials', title: 'Lotus Biscoff Cheese Kunafa', tag: 'Bestseller' },
  { id: 'ps-4', category: 'pitstop-specials', title: 'The 4-Layer Matilda Chocolate Cake', tag: 'Iconic' },
  { id: 'ps-5', category: 'pitstop-specials', title: 'Warm Sticky Toffee Pudding Pot', tag: 'Warm' },
  { id: 'ps-6', category: 'pitstop-specials', title: 'Apple Crumble Skillet & Vanilla Pod Custard', tag: 'Classic' },
  { id: 'ps-7', category: 'pitstop-specials', title: 'Hot Molten Chocolate Lava Dome', tag: 'Theatrical' },
  { id: 'ps-8', category: 'pitstop-specials', title: 'Baklava Gelato Crown', tag: 'Gourmet' },
  { id: 'ps-9', category: 'pitstop-specials', title: 'Saffron Brioche French Toast Sizzler', tag: 'Luxury' },
  { id: 'ps-10', category: 'pitstop-specials', title: 'V12 8,500 RPM Redline Platter', tag: 'Ultimate Share' }
];

export const BEVERAGES = [
  { id: 'bv-1', title: 'V12 Nitro Cold Brew', category: 'Coffee', tag: 'High-Octane' },
  { id: 'bv-2', title: 'Artisanal Bradford Karak Chai', category: 'Chai', tag: 'Slow Brewed' },
  { id: 'bv-3', title: 'Spanish Saffron Latte', category: 'Coffee', tag: 'Signature' },
  { id: 'bv-4', title: 'Pistachio Cream Iced Matcha', category: 'Matcha', tag: 'Japanese Ceremonial' },
  { id: 'bv-5', title: 'Twin-Turbo Flat White', category: 'Coffee', tag: 'Specialty Espresso' },
  { id: 'bv-6', title: 'Exotic Passionfruit Mojito Mocktail', category: 'Mocktail', tag: '0.0% Refreshing' }
];
