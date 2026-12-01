import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Flame, Volume2, Sparkles } from 'lucide-react';
import { useEngineAudio } from '../../hooks/useEngineAudio';

export const V12EngineParallax = ({ onOpenInterestModal }) => {
  const [offsetY, setOffsetY] = useState(0);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  const sectionRef = useRef(null);
  const { revEngine } = useEngineAudio();

  // Optical Parallax Scroll Driver
  useEffect(() => {
    let animId;
    const handleScroll = () => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const winHeight = window.innerHeight;
        // Calculate offset when section is in or near viewport
        if (rect.top <= winHeight && rect.bottom >= 0) {
          // Center of section relative to center of viewport
          const distFromCenter = (rect.top + rect.height / 2) - (winHeight / 2);
          // Smooth optical depth translation factor
          setOffsetY(distFromCenter * 0.28);
        }
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(animId);
      animId = requestAnimationFrame(handleScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(animId);
    };
  }, []);

  const handlePlayV12Sound = () => {
    setIsPlayingSound(true);
    try {
      if (revEngine) {
        revEngine(8500);
      }
    } catch (e) {
      console.warn('Audio play error', e);
    }
    setTimeout(() => {
      setIsPlayingSound(false);
    }, 1800);
  };

  return (
    <section
      ref={sectionRef}
      className="v12-parallax-section"
      aria-label="V12 Supercar and Engine Energy Parallax Experience"
    >
      {/* Background Optical Parallax Image */}
      <div
        className="v12-parallax-bg"
        style={{
          transform: `translate3d(0, ${offsetY}px, 0)`,
          backgroundImage: 'url(/assets/images/parallax-supercar.jpg)',
        }}
      />

      {/* Atmospheric Cinematic Lighting Overlays */}
      <div className="v12-parallax-overlay" />

      {/* Foreground Content Container */}
      <div className="brand-container v12-parallax-content">
        {/* Eyebrow Badge */}
        <div className="v12-parallax-badge">
          <Flame className="w-3.5 h-3.5 text-[#F26A21]" />
          <span>V12 ENGINE PERFORMANCE • LATE-NIGHT ADRENALINE</span>
        </div>

        {/* Editorial Headline */}
        <h2 className="v12-parallax-title">
          Where 8,500 RPM Meets <span className="text-[#F26A21]">Pure Indulgence.</span>
        </h2>

        {/* Description */}
        <p className="v12-parallax-desc">
          Crafted like an atmospheric V12 engine. From our rotating supercar floor and rare 1:18 scale collector galleries to specialty coffee and midnight dessert artistry, experience a destination engineered for adrenaline.
        </p>

        {/* Telemetry / Specs Row */}
        <div className="v12-telemetry-grid">
          <div className="v12-telemetry-item">
            <span className="v12-telemetry-value">8,500</span>
            <span className="v12-telemetry-label">RPM Redline</span>
            <span className="v12-telemetry-sub">Atmospheric Spirit</span>
          </div>

          <div className="v12-telemetry-item">
            <span className="v12-telemetry-value">2:00 AM</span>
            <span className="v12-telemetry-label">Open Daily</span>
            <span className="v12-telemetry-sub">Late-Night Destination</span>
          </div>

          <div className="v12-telemetry-item">
            <span className="v12-telemetry-value">1:18</span>
            <span className="v12-telemetry-label">Diecast Scale</span>
            <span className="v12-telemetry-sub">Collector Boutique</span>
          </div>

          <div className="v12-telemetry-item">
            <span className="v12-telemetry-value">104</span>
            <span className="v12-telemetry-label">Artisan Items</span>
            <span className="v12-telemetry-sub">Waffles, Croffles & Brews</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="v12-parallax-actions">
          <Link to="/bradford" className="brand-button">
            Visit Bradford Flagship <ArrowUpRight size={17} />
          </Link>

          <button
            type="button"
            className="brand-button-outline"
            onClick={() => onOpenInterestModal ? onOpenInterestModal('franchise') : (window.location.href = '/franchise')}
          >
            Own a Franchise <ArrowUpRight size={17} />
          </button>

          <button
            type="button"
            onClick={handlePlayV12Sound}
            className={`v12-audio-btn ${isPlayingSound ? 'v12-audio-active' : ''}`}
            aria-label="Ignite V12 Engine Sound"
          >
            <Volume2 size={16} className={isPlayingSound ? 'animate-pulse text-[#F26A21]' : ''} />
            <span>{isPlayingSound ? 'REV TO 8,500 RPM...' : 'Ignite V12 Sound'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
