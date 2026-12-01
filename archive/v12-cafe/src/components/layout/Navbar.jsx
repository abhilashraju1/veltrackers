import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';

export const Navbar = ({ onOpenInterestModal }) => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const toggle = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [location]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const links = [
    { name: 'Our Story', to: '/concept' },
    { name: 'Locations', to: '/bradford' },
    { name: 'Menu', to: '/menu' },
    { name: 'Diecast Boutique', to: '/gallery' },
    { name: 'Franchise', to: '/franchise' },
  ];

  const handleFranchiseClick = (e) => {
    e.preventDefault();
    if (onOpenInterestModal) {
      onOpenInterestModal('franchise');
    } else {
      window.location.href = '/franchise';
    }
  };

  return (
    <header className="brand-header">
      {/* Top Utility Announcement & Status Bar */}
      <div className="hidden md:block border-b border-white/10 bg-[#062427] text-white/70 text-xs py-2">
        <div className="brand-container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[#F26A21] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              FLAGSHIP OPEN TO 2:00 AM DAILY
            </span>
            <span className="text-white/30">•</span>
            <span>174 Westgate, Bradford BD1 2RY</span>
          </div>
          <div className="flex items-center gap-4 text-white/60">
            <a href="mailto:hello@v12carfe.com" className="hover:text-white transition-colors">
              hello@v12carfe.com
            </a>
            <span className="text-white/30">•</span>
            <span className="text-[#E7D8C8]">Good Coffee • Great Cars • Better People</span>
          </div>
        </div>
      </div>

      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <div className="brand-container header-inner">
        {/* Official Dual Brand Lockup: Tachometer V-Shield Emblem + Wordmark */}
        <Link to="/" className="brand-logo" aria-label="V12 Carfé Home">
          <img
            src="/assets/images/v12-emblem-light.svg"
            alt="V12 Emblem"
            className="brand-logo-emblem"
            width={40}
            height={40}
          />
          <div className="brand-logo-divider" />
          <img
            src="/assets/images/v12-wordmark-light.svg"
            alt="V12 Carfé"
            className="brand-logo-wordmark"
            width={130}
            height={46}
          />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((l) => (
            <Link
              key={l.name}
              to={l.to}
              aria-current={location.pathname === l.to ? 'page' : undefined}
            >
              {l.name}
            </Link>
          ))}
        </nav>

        {/* Primary Franchise Conversion CTA */}
        <button
          type="button"
          className="brand-button header-cta"
          onClick={handleFranchiseClick}
        >
          Own a Franchise <ArrowUpRight size={16} />
        </button>

        {/* Mobile Toggle */}
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Navigation */}
      {open && (
        <nav
          id="mobile-navigation"
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          {links.map((l) => (
            <Link key={l.name} to={l.to} onClick={() => setOpen(false)}>
              {l.name}
            </Link>
          ))}
          <button
            type="button"
            className="brand-button header-cta"
            style={{ marginTop: '12px', width: '100%' }}
            onClick={(e) => {
              setOpen(false);
              handleFranchiseClick(e);
            }}
          >
            Own a Franchise <ArrowUpRight size={16} />
          </button>
        </nav>
      )}
    </header>
  );
};
