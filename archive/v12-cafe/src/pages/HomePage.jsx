import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { HeroParallax } from '../components/hero/HeroParallax';
import { V12EngineParallax } from '../components/parallax/V12EngineParallax';
import { FranchiseContact } from '../components/common/FranchiseContact';

const pillars = [
  {
    tag: 'COLLECTOR BOUTIQUE',
    title: 'Diecast Model Cars',
    subtitle: 'Exclusive 1:18 scale precision collector cars driving high transaction values and community footfall.',
    image: 'diecast-showcase.jpg',
    width: 1200,
    height: 900,
    alt: 'Museum-grade 1:18 scale collector cars in glass showroom showcase',
    link: '/gallery',
    label: 'Explore Diecast Boutique',
  },
  {
    tag: 'ALL-DAY TRADE',
    title: 'Specialty Coffee',
    subtitle: 'Single-origin espresso and artisan brews capturing morning and afternoon customer trade.',
    image: 'coffee-detail.webp',
    width: 1200,
    height: 896,
    alt: 'Barista specialty espresso with intricate latte art and chocolate hazelnut cookie',
    link: '/menu',
    label: 'View Coffee Menu',
  },
  {
    tag: 'OPEN TO 2:00 AM',
    title: 'Artisanal Desserts',
    subtitle: 'Fresh Belgian waffles, signature croffles, and handcrafted cakes driving late-night spend.',
    image: 'dessert-detail.webp',
    width: 1200,
    height: 896,
    alt: 'Golden Belgian waffle with fresh berries, chantilly cream, and warm chocolate drizzle',
    link: '/menu',
    label: 'View 104 Desserts',
  },
];

export const HomePage = ({ onOpenInterestModal }) => (
  <div className="brand-page">
    {/* Section 1: Clean Culinary Hero (Barista Coffee & Signature Desserts) */}
    <HeroParallax onOpenInterestModal={onOpenInterestModal} />

    {/* Section 2: The 3 Core Pillars (The V12 Experience) */}
    <section className="brand-section experience-section">
      <div className="brand-container">
        <div className="section-heading">
          <div>
            <p className="eyebrow" style={{ marginBottom: '8px' }}>THE 3 PILLARS</p>
            <h2>Diecast • Specialty Coffee • Desserts.</h2>
          </div>
          <Link className="brand-link" to="/concept">
            Discover Our Story <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="experience-grid">
          {pillars.map((item) => (
            <article key={item.title} className="experience-item">
              <Link to={item.link} aria-label={`${item.label}: ${item.title}`}>
                <div className="pillar-image-wrapper">
                  <span className="pillar-badge">{item.tag}</span>
                  <img
                    src={`/assets/images/${item.image}`}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </Link>
              <div className="experience-title">
                <h3>{item.title}</h3>
              </div>
              <p>{item.subtitle}</p>
              <Link className="brand-link" to={item.link}>
                {item.label} <ArrowUpRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* Section 3: Dedicated V12 Supercar & Engine Audio Parallax Section */}
    <V12EngineParallax onOpenInterestModal={onOpenInterestModal} />

    {/* Section 4: Operating Bradford Flagship Proof of Concept */}
    <section className="brand-section flagship-banner-section">
      <div className="brand-container flagship-banner-grid">
        <div>
          <p className="eyebrow" style={{ color: 'var(--v12-stone)' }}>PROOF OF CONCEPT</p>
          <h2>Operating Flagship: 174 Westgate, Bradford.</h2>
          <p className="section-description" style={{ color: 'rgba(246, 241, 232, 0.85)' }}>
            Our multi-storey flagship lounge in Bradford proves the model: bustling daytime coffee crowds, evening dessert queues open daily until 2:00 AM, and rotating live supercar showcases.
          </p>
          <div className="brand-actions">
            <Link className="brand-button" to="/bradford">
              Visit Bradford Flagship <ArrowUpRight size={17} />
            </Link>
            <Link className="brand-link" to="/menu" style={{ color: 'var(--v12-ivory)' }}>
              Explore Menu Creations <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="flagship-stats-card">
          <div className="stat-row">
            <span className="stat-label">Operating Hours</span>
            <span className="stat-val">Open to 2:00 AM Daily</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Live Display</span>
            <span className="stat-val">Rotating Supercar Floor</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Menu Scope</span>
            <span className="stat-val">104 Artisanal Creations</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Facilities</span>
            <span className="stat-val">VIP Supercar Meet Bays</span>
          </div>
        </div>
      </div>
    </section>

    {/* Section 5: Franchise Invitation Teaser */}
    <section className="brand-section" style={{ background: 'var(--v12-teal-dark)', color: 'var(--v12-ivory)', textAlign: 'center', paddingBlock: '88px' }}>
      <div className="brand-container" style={{ maxWidth: '680px', margin: '0 auto' }}>
        <p className="eyebrow" style={{ color: 'var(--v12-orange)' }}>FRANCHISE OPPORTUNITIES</p>
        <h2 style={{ fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 600, marginBottom: '20px' }}>
          Own a V12 Carfé Franchise.
        </h2>
        <p style={{ fontSize: '16px', lineHeight: 1.8, color: 'rgba(246, 241, 232, 0.85)', marginBottom: '32px' }}>
          Benefit from high-margin unit economics, a unique late-night monopoly, and complete turnkey operational support across prime UK and international territories.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="brand-button"
            onClick={() => onOpenInterestModal ? onOpenInterestModal('franchise') : (window.location.href = '/franchise')}
          >
            Apply for Territory <ArrowUpRight size={17} />
          </button>
          <Link className="brand-link" to="/franchise" style={{ color: 'var(--v12-ivory)' }}>
            Review Commercial Model <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </section>

    {/* Section 6: Franchise Contact & Direct Application Intake */}
    <FranchiseContact />
  </div>
);
