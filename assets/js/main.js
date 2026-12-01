/**
 * V12 CARFÉ — Main Interactive Logic
 * Speed Telemetry, Parallax Scroll, Menu Filtering, Diecast Showcase & Form Intake
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initParallax();
  initEngineRevControls();
  initTelemetryEngine();
  initMenuSystem();
  initDiecastFilter();
  initInterestForm();
});

/* ==========================================================================
   1. Mobile Navigation
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const isOpen = navLinks.classList.contains('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

/* ==========================================================================
   2. Parallax Scroll Engine (60fps requestAnimationFrame)
   ========================================================================== */
function initParallax() {
  const parallaxElements = document.querySelectorAll('[data-parallax-speed]');
  const floatingBadges = document.querySelectorAll('.parallax-badge');
  if (!parallaxElements.length && !floatingBadges.length) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const scrolled = window.pageYOffset;
        parallaxElements.forEach(el => {
          const speed = parseFloat(el.getAttribute('data-parallax-speed')) || 0.2;
          const yPos = -(scrolled * speed);
          el.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });

        floatingBadges.forEach((badge, index) => {
          const speed = (index % 2 === 0 ? 0.12 : -0.08);
          const yPos = scrolled * speed;
          badge.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });

        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ==========================================================================
   2b. V12 Engine Sound Synthesizer (Web Audio API)
   Generates authentic V12 ignition, multi-cylinder purr & high-RPM rev scream
   ========================================================================== */
let audioCtx = null;
let isRevving = false;

function playV12Rev(targetRpm = 6500) {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const duration = 1.6;
    const now = audioCtx.currentTime;

    // Master gain node
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.35, now + 0.15);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    masterGain.connect(audioCtx.destination);

    // Multi-cylinder harmonic oscillators (V12 firing order)
    const baseFreq = 55 + (targetRpm / 9000) * 160;
    const freqs = [baseFreq, baseFreq * 1.5, baseFreq * 2.0, baseFreq * 3.0];

    freqs.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();

      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.7, now);
      // Pitch ramp up to rev peak, then drop with overrun
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, now + 0.5);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + duration);

      oscGain.gain.value = 0.25 / (idx + 1);
      osc.connect(oscGain);
      oscGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + duration);
    });

    // Update rev button visual state
    const revBtns = document.querySelectorAll('.engine-rev-control');
    revBtns.forEach(b => b.classList.add('revving'));
    setTimeout(() => {
      revBtns.forEach(b => b.classList.remove('revving'));
    }, duration * 1000);

  } catch (err) {
    console.warn('Audio synthesis note:', err);
  }
}

function initEngineRevControls() {
  const revButtons = document.querySelectorAll('.engine-rev-control');
  revButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const currentRpm = parseInt(document.getElementById('gaugeSpeedVal')?.textContent || '50', 10) * 38;
      playV12Rev(Math.max(4500, Math.min(8500, currentRpm)));
    });
  });
}

/* ==========================================================================
   3. Interactive "V12 Telemetry" Speed-to-Food Matcher
   ========================================================================== */
const TELEMETRY_SPEED_ITEMS = [
  { 
    speed: '0 - 60 MPH', 
    rpm: '2,500 RPM', 
    mode: 'Touring Mode', 
    car: 'Cruising Fuel & Warm-Up', 
    flavor: 'Awakening, smooth, aromatic and balanced palate preparation',
    category: 'Specialty Coffee, Karak Chai & Layered Drinks', 
    items: ['Specialty Double Espresso', 'Slow-Brewed Spiced Karak Chai', 'Iced White Choc Matcha', 'Strawberry Mocktail', 'Passion Mocktail', 'Hot Rich Mocha'] 
  },
  { 
    speed: '60 - 140 MPH', 
    rpm: '5,500 RPM', 
    mode: 'Track Mode', 
    car: 'High-Torque Performance Acceleration', 
    flavor: 'Rich chocolate, warm Belgian pastry, caramelized waffle crunch and chilled shakes',
    category: 'Waffle Balls, Skillet Brownies, Shakes & Sundaes', 
    items: ['Ferrari Triple Choc Waffle Balls', 'AMG Snap Waffles', 'Bugatti Biscoff Brownie', 'Cookies N\' Creme Thick Shake', 'Bueno Blitz Shake', 'Roch-Star Sundae', 'Biscoff Cheesecake'] 
  },
  { 
    speed: '140 - 220+ MPH', 
    rpm: '8,500 RPM', 
    mode: 'Hypercar Redline', 
    car: 'Twin-Turbo V12 Redline Apex', 
    flavor: 'Unapologetic decadence: warm melted cheese, golden roasted kataifi, deep fudge and freak creations',
    category: 'The Kunafa Range, 4-Layer Matilda Cakes & Freak Brownies', 
    items: ['Kunafa Strawberries (Fresh & Warm)', 'Kunafa San Sebastian', 'Classic 4-Layer Matilda Fudge Cake', 'Lamborghini SVJ Freak Brownie', 'Kinder Krunch Cake'] 
  }
];

function initTelemetryEngine() {
  const speedSlider = document.getElementById('speedSlider');
  const speedVal = document.getElementById('gaugeSpeedVal');
  const heroSpeedVal = document.getElementById('heroGaugeSpeedVal');
  const modeBadge = document.getElementById('gaugeModeBadge');
  const heroModeBadge = document.getElementById('heroGaugeModeBadge');
  const needle = document.getElementById('gaugeNeedle');
  const heroNeedle = document.getElementById('heroGaugeNeedle');
  const resultsContainer = document.getElementById('telemetryResults');
  const modeButtons = document.querySelectorAll('.mode-btn');

  function updateTelemetry(val) {
    const speed = parseInt(val, 10);
    if (speedVal) speedVal.textContent = speed;
    if (heroSpeedVal) heroSpeedVal.textContent = speed;

    // Angle range from -120 deg (0 mph) to +120 deg (220 mph)
    const angle = -120 + (speed / 220) * 240;
    if (needle) needle.style.transform = `rotate(${angle}deg)`;
    if (heroNeedle) heroNeedle.style.transform = `rotate(${angle}deg)`;

    let modeIndex = 0;
    let modeText = 'TOURING MODE (0-60 MPH)';
    let rpmText = '2,500 RPM';

    if (speed > 140) {
      modeIndex = 2;
      modeText = 'HYPERCAR REDLINE (140-220+ MPH)';
      rpmText = `${Math.round(6500 + ((speed - 140) / 80) * 2000)} RPM`;
    } else if (speed > 60) {
      modeIndex = 1;
      modeText = 'TRACK MODE (60-140 MPH)';
      rpmText = `${Math.round(3500 + ((speed - 60) / 80) * 3000)} RPM`;
    } else {
      rpmText = `${Math.round(1000 + (speed / 60) * 2000)} RPM`;
    }

    if (modeBadge) modeBadge.textContent = modeText;
    if (heroModeBadge) heroModeBadge.textContent = modeText;

    modeButtons.forEach((btn, idx) => {
      btn.classList.toggle('active', idx === modeIndex);
    });

    renderTelemetryResults(modeIndex, speed, rpmText);
  }

  function renderTelemetryResults(index, currentSpeed, currentRpm) {
    if (!resultsContainer) return;
    const tier = TELEMETRY_SPEED_ITEMS[index];
    resultsContainer.innerHTML = `
      <div class="telemetry-item-card" style="grid-column: 1 / -1; background: linear-gradient(135deg, rgba(8, 54, 58, 0.95) 0%, rgba(18, 18, 18, 0.95) 100%); border: 1.5px solid var(--orange-accent); border-radius: 14px; padding: 28px; box-shadow: 0 16px 40px rgba(0,0,0,0.5);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
          <span class="item-speed-badge" style="background: var(--orange-accent); color: var(--charcoal-black); font-weight: 900; font-family: var(--font-telemetry); padding: 5px 14px; border-radius: 4px; font-size: 11px;">
            ${tier.speed} • LIVE: ${currentSpeed || 45} MPH [${currentRpm || tier.rpm}]
          </span>
          <span style="font-family: var(--font-telemetry); font-size: 12px; color: var(--metal-silver);">
            MODE: <strong style="color: var(--ivory-white);">${tier.mode}</strong>
          </span>
        </div>
        
        <h4 class="item-car-name" style="font-size: 22px; color: var(--orange-accent); font-family: var(--font-display); text-transform: uppercase; margin-bottom: 8px;">
          ${tier.category}
        </h4>
        <p style="font-size: 14.5px; color: var(--stone-cream); line-height: 1.6; margin-bottom: 16px;">
          <em>Flavour Dynamics:</em> ${tier.flavor}
        </p>

        <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--teal-border); border-radius: 8px; padding: 14px 18px;">
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: var(--metal-silver); margin-bottom: 8px;">
            MATCHED CREATIONS (FROM OFFICIAL 104 CATALOGUE):
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${tier.items.map(item => `
              <span style="background: rgba(13, 78, 82, 0.5); border: 1px solid rgba(242, 106, 33, 0.4); padding: 5px 12px; border-radius: 999px; font-size: 13px; color: var(--ivory-white);">
                ⚡ ${item}
              </span>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  if (speedSlider) {
    let throttleSoundTimeout;
    speedSlider.addEventListener('input', (e) => {
      const val = e.target.value;
      updateTelemetry(val);
      // Debounce synthetic throttle audio when actively dragging
      clearTimeout(throttleSoundTimeout);
      throttleSoundTimeout = setTimeout(() => {
        playV12Rev(Math.round(2000 + (val / 220) * 6500));
      }, 150);
    });
  }

  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetSpeed = btn.getAttribute('data-speed');
      if (speedSlider && targetSpeed) {
        speedSlider.value = targetSpeed;
        updateTelemetry(targetSpeed);
        playV12Rev(Math.round(2000 + (targetSpeed / 220) * 6500));
      }
    });
  });

  // Initial state
  updateTelemetry(45);
}

/* ==========================================================================
   4. Menu Taxonomy & Data (11 Categories & 104 Headings Only)
   ========================================================================== */
const ALL_MENU_DATA = [
  {
    category: "01 Waffle Balls",
    items: [
      { code: "WFL-01", name: "Ferrari Triple Choc", alt: "Choc Lover" },
      { code: "WFL-02", name: "AMG Snap", alt: "Oh Snap!" },
      { code: "WFL-03", name: "Audi RS Oreo", alt: "Oreo Crumble" },
      { code: "WFL-04", name: "Range Rover Mallow", alt: "Mallow Mountain" },
      { code: "WFL-05", name: "Bugatti Biscoff", alt: "Biscoff Blast" },
      { code: "WFL-06", name: "Bentley Berry", alt: "Berry Heaven" },
      { code: "WFL-07", name: "Porsche Pistachio", alt: "Pista La Vista" },
      { code: "WFL-08", name: "Dodge Dodgy", alt: "The Dodgy One" },
      { code: "WFL-09", name: "Ford Flake", alt: "Take A Flake" },
      { code: "WFL-10", name: "Mini Mint", alt: "Minted" },
      { code: "WFL-11", name: "Koenigsegg Kinder", alt: "Kinder Surprise" },
      { code: "WFL-12", name: "Citroen Cinnamon", alt: "Sweet Cinnamon" },
      { code: "WFL-13", name: "Rolls-Royce Roch-Star", alt: "Nutty Roch-Star" },
      { code: "WFL-14", name: "Aston All Sorts", alt: "All Sorts" },
      { code: "WFL-15", name: "Mini Egg Cooper", alt: "Mini Egg'd" },
      { code: "WFL-16", name: "Two-Seater GT", alt: "Sharing Tray" },
      { code: "WFL-17", name: "Custom Build GT", alt: "Create Your Own Waffle" }
    ]
  },
  {
    category: "02 Brownies",
    items: [
      { code: "BRN-01", name: "Ferrari V12 Brownie", alt: "Triple Chocolate Brownie" },
      { code: "BRN-02", name: "Mercedes Milk Choc", alt: "Milk Chocolate Brownie" },
      { code: "BRN-03", name: "Rolls-Royce White", alt: "White Choc Brownie" },
      { code: "BRN-04", name: "Lambo Nutella", alt: "Nutella Chocolate Brownie" },
      { code: "BRN-05", name: "Bugatti Biscoff Brownie", alt: "Biscoff Brownie" },
      { code: "BRN-06", name: "Bentley Berry Brownie", alt: "Berry Heaven Brownie" },
      { code: "BRN-07", name: "Audi RS Oreo Brownie", alt: "Oreo Brownie" },
      { code: "BRN-08", name: "Koenigsegg Kinder Brownie", alt: "Kinder Brownie" },
      { code: "BRN-09", name: "Tesla GF Brownie", alt: "Gluten Free Brownie" },
      { code: "BRN-10", name: "Lamborghini SVJ Freak", alt: "Freak Brownie" },
      { code: "BRN-11", name: "Custom Tune Brownie", alt: "Create Your Own Brownie" }
    ]
  },
  {
    category: "03 Shakes",
    items: [
      { code: "SHK-01", name: "Cookies N' Creme" },
      { code: "SHK-02", name: "Bueno Blitz" },
      { code: "SHK-03", name: "Terry's Treasure" },
      { code: "SHK-04", name: "Kinderella" },
      { code: "SHK-05", name: "Lotus Biscoff" },
      { code: "SHK-06", name: "O-D" },
      { code: "SHK-07", name: "The Smartest" },
      { code: "SHK-08", name: "Minted" },
      { code: "SHK-09", name: "Ferrero Fusion" },
      { code: "SHK-10", name: "Snickertocker" },
      { code: "SHK-11", name: "Oh My Daze!" },
      { code: "SHK-12", name: "Berry Special" },
      { code: "SHK-13", name: "Honey ILY" },
      { code: "SHK-14", name: "Traffic Jam" },
      { code: "SHK-15", name: "Finding Momo" },
      { code: "SHK-16", name: "You Teasin' Me" },
      { code: "SHK-17", name: "Mango Shake" },
      { code: "SHK-18", name: "Pistachio Dream" },
      { code: "SHK-19", name: "Create Your Own Milkshake" }
    ]
  },
  {
    category: "04 Sundaes",
    items: [
      { code: "SDZ-01", name: "Flaked Sundae" },
      { code: "SDZ-02", name: "Bisc-Off Sundae" },
      { code: "SDZ-03", name: "Roch-Star Sundae" },
      { code: "SDZ-04", name: "Fizzy Bottle Sundae" },
      { code: "SDZ-05", name: "Kinder X Kinder Sundae" },
      { code: "SDZ-06", name: "Smartest Sundae" },
      { code: "SDZ-07", name: "Oreo Sundae" },
      { code: "SDZ-08", name: "Strawberry Crush Sundae" },
      { code: "SDZ-09", name: "Honeycomb Sundae" },
      { code: "SDZ-10", name: "Mallow Mallow Sundae" },
      { code: "SDZ-11", name: "Crack Brownie Sundae" },
      { code: "SDZ-12", name: "Create Your Own Sundae" }
    ]
  },
  {
    category: "05 Cheesecakes",
    items: [
      { code: "CHC-01", name: "The OG" },
      { code: "CHC-02", name: "Oreo & White" },
      { code: "CHC-03", name: "Biscoff Cheesecake" },
      { code: "CHC-04", name: "Pistachio Cheesecake" },
      { code: "CHC-05", name: "Oh Snap!" },
      { code: "CHC-06", name: "Kinder Heaven" },
      { code: "CHC-07", name: "The Dodgy One" },
      { code: "CHC-08", name: "Choc Lover" },
      { code: "CHC-09", name: "Create Your Own Cheesecake" }
    ]
  },
  {
    category: "06 Kunafa Range",
    items: [
      { code: "KNF-01", name: "Kunafa Strawberries" },
      { code: "KNF-02", name: "Kunafa Brownie" },
      { code: "KNF-03", name: "Kunafa San Sebastian" },
      { code: "KNF-04", name: "Kunafa Sundae" },
      { code: "KNF-05", name: "Kunafa Matilda Cake" },
      { code: "KNF-06", name: "Create Your Own Kunafa" }
    ]
  },
  {
    category: "07 Matilda and Crunch Cakes",
    items: [
      { code: "CKE-01", name: "Classic Matilda" },
      { code: "CKE-02", name: "Kinder Matilda" },
      { code: "CKE-03", name: "Mini Egg Crunch" },
      { code: "CKE-04", name: "All Sorts Of Crunch" },
      { code: "CKE-05", name: "Crunch(ie)" },
      { code: "CKE-06", name: "Kinder Krunch" },
      { code: "CKE-07", name: "Create Your Own Cake" }
    ]
  },
  {
    category: "08 Matcha",
    items: [
      { code: "MTC-01", name: "Iced White Choc Matcha" },
      { code: "MTC-02", name: "Iced Blueberry Matcha" },
      { code: "MTC-03", name: "Iced Strawberry Matcha" },
      { code: "MTC-04", name: "Iced Banana Bread Matcha" },
      { code: "MTC-05", name: "Iced Mango Coconut Matcha" },
      { code: "MTC-06", name: "Iced Kinder Matcha" }
    ]
  },
  {
    category: "09 Mocktails",
    items: [
      { code: "MCK-01", name: "Strawberry Mocktail" },
      { code: "MCK-02", name: "Passion Mocktail" },
      { code: "MCK-03", name: "Tropical Mocktail" },
      { code: "MCK-04", name: "Lychee Mocktail" },
      { code: "MCK-05", name: "Cherry Mocktail" },
      { code: "MCK-06", name: "Blueberry Mocktail" },
      { code: "MCK-07", name: "Summer Bliss Mocktail" },
      { code: "MCK-08", name: "Berry Burst Mocktail" }
    ]
  },
  {
    category: "10 Other Desserts",
    items: [
      { code: "DST-01", name: "Chocolate Strawberries" },
      { code: "DST-02", name: "Create Your Own Dessert" }
    ]
  },
  {
    category: "11 Pitstop Specials",
    items: [
      { code: "PIT-01", name: "McFlurrys" },
      { code: "PIT-02", name: "Mocha" },
      { code: "PIT-03", name: "Create Your Own Waffle" },
      { code: "PIT-04", name: "Chocolate Cake & Custard" },
      { code: "PIT-05", name: "Gulab Jamun" },
      { code: "PIT-06", name: "Cookie Dough" },
      { code: "PIT-07", name: "Karak Chai" }
    ]
  }
];

function initMenuSystem() {
  const chipsContainer = document.getElementById('categoryChips');
  const menuContainer = document.getElementById('menuSectionsWrapper');
  const searchInput = document.getElementById('menuSearchInput');

  let activeCategory = 'All';

  // Render category chips
  if (chipsContainer) {
    const categories = ['All', ...ALL_MENU_DATA.map(c => c.category)];
    chipsContainer.innerHTML = categories.map(cat => `
      <button type="button" class="cat-chip ${cat === 'All' ? 'active' : ''}" data-category="${cat}">
        ${cat.replace(/^\d+\s*/, '')}
      </button>
    `).join('');

    chipsContainer.querySelectorAll('.cat-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        chipsContainer.querySelectorAll('.cat-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-category');
        renderMenu();
      });
    });
  }

  function renderMenu() {
    if (!menuContainer) return;
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();

    const filteredSections = ALL_MENU_DATA.map(sec => {
      if (activeCategory !== 'All' && sec.category !== activeCategory) {
        return null;
      }
      const matchingItems = sec.items.filter(item => {
        if (!query) return true;
        const searchStr = `${item.code} ${item.name} ${item.alt || ''}`.toLowerCase();
        return searchStr.includes(query);
      });
      return matchingItems.length ? { ...sec, items: matchingItems } : null;
    }).filter(Boolean);

    if (!filteredSections.length) {
      menuContainer.innerHTML = `
        <div style="text-align: center; padding: 48px 0; color: var(--metal-silver);">
          <p style="font-size: 18px;">No menu items matched your search query.</p>
        </div>
      `;
      return;
    }

    menuContainer.innerHTML = filteredSections.map(sec => `
      <div class="menu-category-group">
        <div class="menu-cat-header">
          <h3 class="menu-cat-title">${sec.category}</h3>
          <span class="menu-cat-count">${sec.items.length} ITEMS</span>
        </div>
        <div class="menu-items-grid">
          ${sec.items.map(item => `
            <div class="menu-item-badge-card">
              <span class="menu-item-code">${item.code}</span>
              <div class="menu-item-primary-name">${item.name}</div>
              ${item.alt ? `<div class="menu-item-secondary-name">Menu Name: ${item.alt}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('input', renderMenu);
  }

  renderMenu();
}

/* ==========================================================================
   5. Diecast Model Showcase Filtering
   ========================================================================== */
function initDiecastFilter() {
  const chips = document.querySelectorAll('.scale-chip');
  const cards = document.querySelectorAll('.diecast-card');

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const targetScale = chip.getAttribute('data-scale');

      cards.forEach(card => {
        const cardScale = card.getAttribute('data-scale');
        if (targetScale === 'All' || cardScale === targetScale) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

function initInterestForm() {
  const trackBtns = document.querySelectorAll('.track-btn');
  const form = document.getElementById('interestIntakeForm');
  const successBanner = document.getElementById('formSuccessBanner');
  const trackInput = document.getElementById('selectedTrackInput');
  const messageInput = document.getElementById('interestMessage') || document.getElementById('workDetails');
  const messageLabel = document.querySelector('label[for="interestMessage"]') || document.querySelector('label[for="workDetails"]');

  const TRACK_CONFIG = {
    'Franchise Opportunity': {
      label: 'Franchise Territory & Financial Proposal *',
      placeholder: 'Specify your target city/territory, timeline to open, and previous hospitality/retail business experience...'
    },
    'Supercar Showcase & Sales': {
      label: 'Supercar Details & Consignment Requirements *',
      placeholder: 'Provide make, model, year, mileage, desired reserve price, and whether you wish to display at 174 Westgate, Bradford...'
    },
    'Diecast Models & Sourcing': {
      label: 'Collector Sourcing & Pre-Order Wishlist *',
      placeholder: 'Tell us which scales (1:18, 1:24, 1:64) or specific manufacturer models you are looking to pre-order or consign...'
    },
    'Pit Crew & Careers': {
      label: 'Role Interest & Background Experience *',
      placeholder: 'Describe your experience (Barista, Dessert Artisan, Front-of-House Manager) and your availability for evening/late-night shifts...'
    }
  };

  trackBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      trackBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const trackVal = btn.getAttribute('data-track');
      if (trackInput) trackInput.value = trackVal;

      if (TRACK_CONFIG[trackVal]) {
        if (messageLabel) messageLabel.textContent = TRACK_CONFIG[trackVal].label;
        if (messageInput) messageInput.placeholder = TRACK_CONFIG[trackVal].placeholder;
      }
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'TRANSMITTING V12 TELEMETRY...';
      }

      const randomId = Math.floor(1000 + Math.random() * 9000);
      const trackingCode = `V12-INT-${randomId}`;

      setTimeout(() => {
        form.style.display = 'none';
        if (successBanner) {
          successBanner.style.display = 'block';
          const codeEl = successBanner.querySelector('.telemetry-ref-code');
          if (codeEl) {
            codeEl.textContent = trackingCode;
          } else {
            const codeBox = document.createElement('div');
            codeBox.style.cssText = 'margin-top: 14px; font-family: var(--font-telemetry); font-size: 13px; color: var(--orange-accent); background: rgba(0,0,0,0.4); padding: 8px 16px; border-radius: 6px; display: inline-block; border: 1px solid var(--teal-border);';
            codeBox.innerHTML = `TELEMETRY DOSSIER REF: <strong>${trackingCode}</strong>`;
            successBanner.appendChild(codeBox);
          }
        }
      }, 600);
    });
  }
}
