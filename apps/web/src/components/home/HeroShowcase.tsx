'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ArrowRight, CheckCircle2, Lock, Radio, ShieldCheck, Truck } from 'lucide-react';
import { SecondaryLinkButton } from '@/components/ui/Primitives';

type LayerId = 'ghost' | 's5' | 'gps';

const LAYERS: Array<{
  id: LayerId;
  num: string;
  tag: string;
  label: string;
  detail: string;
  href: string;
  cta: string;
}> = [
  {
    id: 'ghost',
    num: '01',
    tag: 'IMMOBILISER',
    label: 'Ghost-II CAN-Bus',
    detail: 'Zero-signal stealth engine lock unlocked only by your steering-wheel button PIN.',
    href: '/products?category=Ghost+Immobiliser',
    cta: 'View Ghost-II',
  },
  {
    id: 's5',
    num: '02',
    tag: 'RECOVERY',
    label: 'Thatcham S5 ADR',
    detail: 'Concealed GPS/GSM recovery with Automatic Driver Recognition tags & 24/7 UK monitoring.',
    href: '/products?install=with',
    cta: 'Explore Fitted S5',
  },
  {
    id: 'gps',
    num: '03',
    tag: 'TELEMATICS',
    label: '4G Fleet Telemetry',
    detail: 'Real-time route tracking, tamper alerts, and multi-network SIM connectivity.',
    href: '/fleet-tracking',
    cta: 'Open Fleet Demo',
  },
];

export function HeroShowcase({
  totalCount,
  withoutCount,
}: {
  totalCount: number;
  withoutCount: number;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const vehicleFloatRef = useRef<HTMLDivElement>(null);
  const vehicleTiltRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<{
    rx: gsap.QuickToFunc;
    ry: gsap.QuickToFunc;
    tx: gsap.QuickToFunc;
  } | null>(null);
  const [activeLayer, setActiveLayer] = useState<LayerId>('s5');

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.hero-reveal', {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
        gsap.from('.hero-obsidian-stage', {
          y: 20,
          opacity: 0,
          duration: 0.7,
          delay: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        if (vehicleFloatRef.current) {
          gsap.set(vehicleFloatRef.current, { transformPerspective: 1000 });
          gsap.to(vehicleFloatRef.current, {
            y: -7,
            rotateY: 2.2,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }

        if (vehicleTiltRef.current) {
          gsap.set(vehicleTiltRef.current, { transformPerspective: 1000 });
          tiltRef.current = {
            rx: gsap.quickTo(vehicleTiltRef.current, 'rotateX', { duration: 0.45, ease: 'power3.out' }),
            ry: gsap.quickTo(vehicleTiltRef.current, 'rotateY', { duration: 0.45, ease: 'power3.out' }),
            tx: gsap.quickTo(vehicleTiltRef.current, 'x', { duration: 0.45, ease: 'power3.out' }),
          };
        }
      }, heroRef);
      return () => {
        tiltRef.current = null;
        ctx.revert();
      };
    });
    return () => mm.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    el.style.setProperty('--mx', `${(nx * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(ny * 100).toFixed(1)}%`);

    if (tiltRef.current) {
      tiltRef.current.ry((nx - 0.5) * 18);
      tiltRef.current.rx((0.5 - ny) * 10);
      tiltRef.current.tx((nx - 0.5) * 16);
    }
  };

  const handleMouseLeave = () => {
    if (tiltRef.current) {
      tiltRef.current.rx(0);
      tiltRef.current.ry(0);
      tiltRef.current.tx(0);
    }
  };

  const selected = LAYERS.find((l) => l.id === activeLayer) || LAYERS[1];

  return (
    <section ref={heroRef} className="bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-10 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left White-First Editorial Column */}
        <div className="lg:col-span-5 space-y-5 relative z-10">
          <div className="hero-reveal inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EFF6FF] border border-blue-200/80 text-[#1D4ED8] text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Thatcham S5/S7 • Ghost-II Immobilisers • Fleet Telematics</span>
          </div>

          <h1 className="hero-reveal font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[#0B1220] leading-[1.06]">
            Your vehicle. <span className="text-[#2563EB]">Protected.</span>
          </h1>

          <p className="hero-reveal text-base sm:text-lg text-[#64748B] max-w-xl leading-relaxed">
            Insurance-approved vehicle security, stealth CAN-Bus immobilisers, and 24/7 GPS recovery—installed at our
            Bradford BD9 workshop or by mobile engineers across the UK.
          </p>

          <div className="hero-reveal flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <Link
              href="/products?install=with"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-all hover:-translate-y-0.5 shadow-sm shadow-blue-600/20"
            >
              Explore Fitted Security <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <SecondaryLinkButton href="/products?install=without" className="min-h-[48px] px-6">
              Browse Self-Install {withoutCount > 0 ? `(${withoutCount})` : ''}
            </SecondaryLinkButton>
          </div>

          <div className="hero-reveal pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#64748B]">
            <span className="inline-flex items-center gap-1.5 text-[#047857]">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {totalCount > 0 ? `${totalCount} verified security products` : 'Verified security hardware'}
            </span>
            <Link href="/fleet-tracking" className="inline-flex items-center gap-1.5 text-[#0B1220] hover:text-[#2563EB]">
              <Truck className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              Interactive Fleet Demo →
            </Link>
          </div>
        </div>

        {/* Right Obsidian 3D-Tilt Studio Showcase (Zero Dots on Vehicle) */}
        <div className="lg:col-span-7">
          <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              '--mx': '58%',
              '--my': '42%',
              background: 'radial-gradient(circle at 60% 34%, #1E3A8A 0%, #0B1220 72%)',
            } as React.CSSProperties}
            className="hero-obsidian-stage relative rounded-3xl p-4 sm:p-6 overflow-hidden shadow-2xl shadow-slate-900/20 border border-slate-800/80"
          >
            {/* Interactive Mouse-Following Rim Spotlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background:
                  'radial-gradient(420px circle at var(--mx) var(--my), rgba(59, 130, 246, 0.22), transparent 65%)',
              }}
            />

            {/* Top Glassmorphic Header Row */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-[0.08em] uppercase text-blue-300">
                Veltrackers Security Architecture
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 rounded-full">
                Thatcham S5 • Ghost-II
              </span>
            </div>

            {/* 3D Perspective Float + Interactive Tilt Vehicle Stage */}
            <div ref={vehicleFloatRef} className="relative z-10 py-2 will-change-transform">
              <div ref={vehicleTiltRef} className="will-change-transform">
                <img
                  src="/images/vel06/hero-luxury-suv-obsidian.png"
                  alt="Obsidian luxury performance SUV representing Veltrackers Thatcham S5, Ghost-II, and GPS protection"
                  className="w-full h-auto object-contain select-none"
                  style={{
                    filter: 'drop-shadow(0 24px 30px rgba(0, 0, 0, 0.72))',
                  }}
                />
              </div>
            </div>

            {/* Interactive 3-Pillar Security Bar */}
            <div className="relative z-10 border-t border-white/10 pt-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist" aria-label="Vehicle security layers">
                {LAYERS.map((layer) => {
                  const isActive = activeLayer === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveLayer(layer.id)}
                      className={`text-left rounded-xl px-3.5 py-2.5 transition-all border focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                        isActive
                          ? 'bg-white/12 border-blue-400/60 shadow-sm'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-blue-300">
                        <span>{layer.num}</span>
                        <span>•</span>
                        <span>{layer.tag}</span>
                      </div>
                      <div className="text-xs font-semibold text-white mt-0.5">{layer.label}</div>
                    </button>
                  );
                })}
              </div>

              {/* Active Layer Detail & Direct Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl bg-white/[0.05] border border-white/10 px-3.5 py-2.5">
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                    {selected.id === 'ghost' ? (
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : selected.id === 'gps' ? (
                      <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">{selected.detail}</p>
                </div>
                <Link
                  href={selected.href}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:text-white whitespace-nowrap shrink-0"
                >
                  {selected.cta} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
