import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Coffee, Car, UtensilsCrossed } from 'lucide-react';

export const ConceptPage = () => {
  return (
    <div className="brand-page">
      {/* Editorial Intro */}
      <section className="brand-section" style={{ background: 'var(--v12-teal-dark)', color: 'var(--v12-ivory)', paddingBlock: '80px' }}>
        <div className="brand-container" style={{ maxWidth: '840px', textAlign: 'center', margin: '0 auto' }}>
          <p className="eyebrow" style={{ color: 'var(--v12-orange)' }}>OUR STORY // THE 3 PILLARS</p>
          <h1 style={{ fontSize: 'clamp(40px, 5.5vw, 68px)', fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: '24px' }}>
            Three Passions. One Destination.
          </h1>
          <p style={{ fontSize: '18px', lineHeight: 1.8, color: 'rgba(246, 241, 232, 0.88)', margin: '0 auto 36px' }}>
            V12 Carfé unites automotive enthusiasm with specialty morning-to-afternoon coffee and late-night artisanal desserts, capturing multiple high-spend dayparts under one roof.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link className="brand-button" to="/franchise">
              Franchise Opportunities <ArrowUpRight size={17} />
            </Link>
            <Link className="brand-link" to="/menu" style={{ color: 'var(--v12-ivory)' }}>
              Explore Our Menu <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Pillar 1: Diecast Model Cars */}
      <section className="brand-section" style={{ background: 'var(--v12-ivory)', color: 'var(--v12-charcoal)', paddingBlock: '96px' }}>
        <div className="brand-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--v12-orange)', fontWeight: 700, fontSize: '12px', letterSpacing: '0.12em', marginBottom: '16px' }}>
              <Car size={18} />
              <span>HIGH-MARGIN COLLECTOR RETAIL</span>
            </div>
            <h2 style={{ fontSize: 'clamp(32px, 3.8vw, 48px)', fontWeight: 600, lineHeight: 1.15, marginBottom: '20px', color: 'var(--v12-teal-dark)' }}>
              Precision Diecast Model Cars.
            </h2>
            <p style={{ fontSize: '16px', lineHeight: 1.85, color: '#333333', marginBottom: '24px' }}>
              Curated displays of 1:18, 1:24, and 1:64 scale precision collector models from Ferrari, Porsche, Lamborghini, and iconic motorsport legends. These museum-quality pieces turn casual café visitors into lifelong collectors and deliver exceptional retail transaction values.
            </p>
            <Link className="brand-link" to="/gallery">
              View Model Gallery <ArrowUpRight size={16} />
            </Link>
          </div>
          <div>
            <img
              src="/assets/images/concept-diecast.jpg"
              alt="Museum-grade 1:18 scale precision collector cars displayed in backlit gallery wall"
              style={{ width: '100%', height: '420px', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 16px 36px rgba(0,0,0,0.1)' }}
            />
          </div>
        </div>
      </section>

      {/* Pillar 2: Specialty Coffee */}
      <section className="brand-section" style={{ background: 'var(--v12-stone)', color: 'var(--v12-charcoal)', paddingBlock: '96px' }}>
        <div className="brand-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
          <div style={{ order: 2 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--v12-teal)', fontWeight: 700, fontSize: '12px', letterSpacing: '0.12em', marginBottom: '16px' }}>
              <Coffee size={18} />
              <span>DAILY RECURRING VOLUME</span>
            </div>
            <h2 style={{ fontSize: 'clamp(32px, 3.8vw, 48px)', fontWeight: 600, lineHeight: 1.15, marginBottom: '20px', color: 'var(--v12-teal-dark)' }}>
              Specialty Barista Coffee.
            </h2>
            <p style={{ fontSize: '16px', lineHeight: 1.85, color: '#2B2B2B', marginBottom: '24px' }}>
              Single-origin beans, precision espresso brewing, and signature automotive-inspired blends. Our morning-to-afternoon trade captures high-frequency repeat patrons, remote professionals, and daytime social meets.
            </p>
            <Link className="brand-link" to="/menu">
              Discover Coffee Menu <ArrowUpRight size={16} />
            </Link>
          </div>
          <div style={{ order: 1 }}>
            <img
              src="/assets/images/concept-coffee.jpg"
              alt="Artisan barista pouring silky latte art with roasted single-origin espresso at V12 Carfé"
              style={{ width: '100%', height: '420px', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 16px 36px rgba(0,0,0,0.1)' }}
            />
          </div>
        </div>
      </section>

      {/* Pillar 3: Artisanal Desserts */}
      <section className="brand-section" style={{ background: 'var(--v12-ivory)', color: 'var(--v12-charcoal)', paddingBlock: '96px' }}>
        <div className="brand-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '64px', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--v12-orange)', fontWeight: 700, fontSize: '12px', letterSpacing: '0.12em', marginBottom: '16px' }}>
              <UtensilsCrossed size={18} />
              <span>LATE-NIGHT DESTINATION (2:00 AM)</span>
            </div>
            <h2 style={{ fontSize: 'clamp(32px, 3.8vw, 48px)', fontWeight: 600, lineHeight: 1.15, marginBottom: '20px', color: 'var(--v12-teal-dark)' }}>
              Handcrafted Artisanal Desserts.
            </h2>
            <p style={{ fontSize: '16px', lineHeight: 1.85, color: '#333333', marginBottom: '24px' }}>
              Loaded Belgian waffles, artisanal croffles, hot cookie doughs, and premium Italian cakes. Operating every evening until 2:00 AM, V12 Carfé dominates the late-night social and dessert lounge scene.
            </p>
            <Link className="brand-link" to="/menu">
              Explore 104 Desserts <ArrowUpRight size={16} />
            </Link>
          </div>
          <div>
            <img
              src="/assets/images/concept-dessert.jpg"
              alt="Gourmet layered kunafa waffle with warm Belgian chocolate and fresh raspberries"
              style={{ width: '100%', height: '420px', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 16px 36px rgba(0,0,0,0.1)' }}
            />
          </div>
        </div>
      </section>

      {/* Franchise Call to Action Banner */}
      <section className="brand-section" style={{ background: 'var(--v12-teal-dark)', color: 'var(--v12-ivory)', textAlign: 'center', paddingBlock: '80px' }}>
        <div className="brand-container" style={{ maxWidth: '680px', margin: '0 auto' }}>
          <p className="eyebrow" style={{ color: 'var(--v12-orange)' }}>EXPANSION</p>
          <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 600, marginBottom: '18px' }}>
            Bring V12 Carfé to Your City.
          </h2>
          <p style={{ fontSize: '16px', lineHeight: 1.8, color: 'rgba(246, 241, 232, 0.85)', marginBottom: '32px' }}>
            Learn more about our turnkey franchise packages, financial returns, and prime territory availability.
          </p>
          <Link className="brand-button" to="/franchise">
            Enquire About a Franchise <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
};
