// VEL.04 Shared Prototype Helpers — Isolated Illustrative Data Only
window.VEL_PRODUCTS = [
  {
    id: 'ts-15107251765623',
    sku: 'BDL-TNS5-GHOST3-15',
    slug: 'tracker-s5-plus-and-ghost-immobiliser',
    name: 'TRACKER S5 plus and Ghost Immobiliser',
    brand: 'Autowatch',
    category: 'Ghost Immobiliser',
    installRequired: true,
    certification: 'TASSA Approved',
    sellPrice: 998,
    wasPrice: 1048,
    subscriptionPlan: 'No monthly fee',
    warrantyMonths: 36,
    qtyOnHand: 12,
    reservedQty: 0,
    status: 'ACTIVE',
    imageUrl: '../../../apps/web/public/images/products/synced/tracker-s5-plus-and-ghost-immobiliser-1.webp'
  },
  {
    id: 'ts-8276490485996',
    sku: 'STDEF-S5-8',
    slug: 'scorpion-s5-vehicle-tracker-and-alarm',
    name: 'Scorpion DEFENDER S5 Tracker and Alarm',
    brand: 'ScorpionTrack',
    category: 'Thatcham S5',
    installRequired: true,
    certification: 'Thatcham S5 Approved',
    sellPrice: 999,
    wasPrice: null,
    subscriptionPlan: '£9.99–£14.99/mo',
    warrantyMonths: 36,
    qtyOnHand: 12,
    reservedQty: 0,
    status: 'ACTIVE',
    imageUrl: '../../../apps/web/public/images/products/synced/scorpion-s5-vehicle-tracker-and-alarm-1.webp'
  },
  {
    id: 'ts-15013512053111',
    sku: 'STQS7-19',
    slug: 'scorpiontrack-quantum3',
    name: 'ScorpionTrack Quantum3',
    brand: 'ScorpionTrack',
    category: 'Thatcham S7',
    installRequired: true,
    certification: 'Thatcham S7 Approved',
    sellPrice: 249,
    wasPrice: null,
    subscriptionPlan: '£9.99–£14.99/mo',
    warrantyMonths: 36,
    qtyOnHand: 12,
    reservedQty: 0,
    status: 'ACTIVE',
    imageUrl: '../../../apps/web/public/images/products/synced/scorpiontrack-quantum3-1.webp'
  },
  {
    id: 'ts-15592465367415',
    sku: 'STQ-SF-3',
    slug: 'scorpiontrack-quantum-self-fit-gps-tracker',
    name: 'ScorpionTrack Quantum Self-Fit GPS Tracker',
    brand: 'ScorpionTrack',
    category: 'Asset & Plant',
    installRequired: false,
    certification: 'UKCA / CE / RED',
    sellPrice: 189,
    wasPrice: null,
    subscriptionPlan: '£9.99–£14.99/mo',
    warrantyMonths: 24,
    qtyOnHand: 12,
    reservedQty: 0,
    status: 'ACTIVE',
    imageUrl: '../../../apps/web/public/images/products/synced/scorpiontrack-quantum-self-fit-gps-tracker-1.webp'
  },
  {
    id: 'ts-extra-ev-gps',
    sku: 'VT-FLT-EV-07',
    slug: 'trackershop-electric-vehicle-ev-gps-tracker',
    name: 'TrackerShop Electric Vehicle (EV) GPS Tracker',
    brand: 'TrackerShop',
    category: 'Fleet & Haulage',
    installRequired: true,
    certification: 'UKCA / CE / RED',
    sellPrice: 219,
    wasPrice: 249,
    subscriptionPlan: '£12.99/mo',
    warrantyMonths: 36,
    qtyOnHand: 8,
    reservedQty: 0,
    status: 'ACTIVE',
    imageUrl: '../../../apps/web/public/images/products/ev-fleet-unit.png'
  }
];

window.VelModal = (function () {
  let activeModal = null;
  let lastFocused = null;

  function getFocusable(el) {
    return Array.from(el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
  }

  function open(id) {
    const el = document.getElementById(id);
    if (!el) return;
    lastFocused = document.activeElement;
    activeModal = el;
    el.classList.add('open');
    const items = getFocusable(el);
    if (items.length) items[0].focus();
  }

  function close() {
    if (!activeModal) return;
    activeModal.classList.remove('open');
    activeModal = null;
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  document.addEventListener('keydown', (e) => {
    if (!activeModal) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === 'Tab') {
      const items = getFocusable(activeModal);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return { open, close };
})();

window.toggleTheme = function () {
  const root = document.documentElement;
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) btn.textContent = next === 'dark' ? 'Light Mode' : 'Dark Mode';
};
