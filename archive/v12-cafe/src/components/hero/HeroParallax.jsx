import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export const HeroParallax = ({ onOpenInterestModal }) => {
  const [scrollY, setScrollY] = useState(0);

  // Smooth scroll listener for gentle background depth
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleFranchiseClick = (e) => {
    e.preventDefault();
    if (onOpenInterestModal) {
      onOpenInterestModal('franchise');
    } else {
      window.location.href = '/franchise';
    }
  };

  const bgOffsetY = scrollY * 0.18;

  return (
    <section className="brand-hero relative overflow-hidden">
      {/* Background Parallax Depth Layer */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          transform: `translateY(${bgOffsetY}px)`,
          backgroundImage:
            'radial-gradient(circle at 75% 40%, rgba(242, 106, 33, 0.25) 0%, transparent 60%), linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 48px',
          willChange: 'transform',
        }}
      />

      <div className="brand-container hero-grid relative z-10">
        <div className="hero-copy">
          <p className="eyebrow" style={{ color: 'var(--v12-orange)', marginBottom: '16px' }}>
            LEGENDARY FLAVOURS • SAME ENERGY
          </p>

          <h1>Where Performance Meets Desserts.</h1>

          <p className="hero-description">
            Specialty coffee, artisanal desserts, and rare collectible diecast cars under one roof. Operating daily to 2:00 AM.
          </p>

          <div className="brand-actions">
            <button
              type="button"
              className="brand-button"
              onClick={handleFranchiseClick}
            >
              Own a Franchise <ArrowUpRight size={17} />
            </button>
            <Link className="brand-link" to="/menu" style={{ color: 'var(--v12-ivory)' }}>
              Explore Menu <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div
          className="hero-visual"
          aria-label="Specialty coffee and signature artisanal desserts at V12 Carfé"
        >
          <figure className="hero-image">
            <img
              src="/assets/images/hero-coffee-dessert.webp"
              width={1200}
              height={900}
              alt="Artisanal V12 latte art, fresh Belgian waffle with berries, and signature V12 chocolate tiramisu on dark marble"
              fetchpriority="high"
              decoding="async"
            />
          </figure>
        </div>
      </div>
    </section>
  );
};
