'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CheckCircle2, Lock, PackageCheck, Wrench } from 'lucide-react';
import { SectionHeader } from '@/components/ui/Primitives';

gsap.registerPlugin(ScrollTrigger);

export function BentoSolutionsSection({
  withCount,
  withoutCount,
}: {
  withCount: number;
  withoutCount: number;
}) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.bento-card', {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }, sectionRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="solutions-heading"
      className="bg-[#F8FAFC] border-y border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <SectionHeader
          eyebrow="Security Solutions"
          title="Purpose-built hardware across every tier"
          description="From insurance-mandated Thatcham S5 systems to 180-day magnetic asset trackers."
        />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Link
            href="/products?install=with"
            className="bento-card lg:col-span-2 group relative rounded-2xl border border-[#E2E8F0] bg-white p-7 hover:border-[#2563EB]/60 hover:shadow-md transition-all flex flex-col justify-between gap-6 overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#EFF6FF] opacity-80 blur-2xl"
            />
            <div className="space-y-3 max-w-xl relative z-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] px-3 py-1 rounded-full">
                  <Wrench className="w-3.5 h-3.5" aria-hidden="true" /> Professionally Fitted
                </span>
                <span className="text-[11px] font-semibold text-[#0B1220] bg-[#F1F5F9] px-2.5 py-1 rounded-full">
                  From £199 fitted
                </span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B1220]">
                Thatcham S5, S7 &amp; CAN-Bus Ghost-II Immobilisers
              </h3>
              <p className="text-sm text-[#64748B] leading-relaxed">
                Concealed installation by qualified technicians with Automatic Driver Recognition (ADR) tags,
                relay-theft protection, and insurer certification.
              </p>

              <div className="pt-2 flex flex-wrap gap-2">
                {['ADR Driver Tags', 'Relay Theft Block', 'Insurer Certificate'].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E293B] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 rounded-lg"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <span className="relative z-10 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] group-hover:translate-x-1 transition-transform">
              View {withCount > 0 ? `${withCount} ` : ''}fitted systems{' '}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>

          <div className="grid grid-cols-1 gap-6">
            <Link
              href="/products?install=without"
              className="bento-card group rounded-2xl border border-[#E2E8F0] bg-white p-6 hover:border-[#2563EB]/60 hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] bg-[#ECFDF5] px-2.5 py-1 rounded-full">
                    <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" /> Self-Install
                  </span>
                  <span className="text-[11px] font-semibold text-[#0B1220] bg-[#F1F5F9] px-2.5 py-1 rounded-full">
                    From £34
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1220]">
                  Magnetic, OBD-II &amp; Battery Trackers
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Rapid self-fit GPS units ready for immediate dispatch without an engineer appointment.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1220] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all">
                Browse {withoutCount > 0 ? `${withoutCount}+ ` : ''}self-install{' '}
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/products?category=Ghost+Immobiliser"
              className="bento-card group rounded-2xl border border-[#E2E8F0] bg-white p-6 hover:border-[#2563EB]/60 hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1220] bg-[#F1F5F9] px-2.5 py-1 rounded-full">
                    <Lock className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" /> Immobilisers
                  </span>
                  <span className="text-[11px] font-semibold text-[#047857] bg-[#ECFDF5] px-2.5 py-1 rounded-full">
                    No monthly fee
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B1220]">
                  Autowatch Ghost-II &amp; S5 Bundles
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  No radio signals or key-fob cloning exposure—engine start protected by your vehicle button PIN.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1220] group-hover:text-[#2563EB] group-hover:translate-x-1 transition-all">
                Explore immobilisers <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InstallationJourneySection({
  steps,
}: {
  steps: Array<{ step: string; title: string; description: string }>;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<SVGLineElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.from('.journey-step', {
          y: 18,
          opacity: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            once: true,
          },
        });
        if (lineRef.current) {
          gsap.fromTo(
            lineRef.current,
            { strokeDashoffset: 1000 },
            {
              strokeDashoffset: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionRef.current,
                start: 'top 78%',
                end: 'center 50%',
                scrub: 0.5,
              },
            },
          );
        }
      }, sectionRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="installation-heading"
      className="bg-[#F8FAFC] border-y border-[#E2E8F0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <SectionHeader
          eyebrow="Installation Journey"
          title="Clear, structured fitting from selection to handover"
          description="Every fitted installation follows our verified workflow with online booking tracking."
        />

        {/* Visible Desktop Scroll-Scrubbed Progress Track */}
        <div className="hidden lg:block relative mt-8 mb-5 px-6">
          <svg
            aria-hidden="true"
            className="w-full h-2"
            viewBox="0 0 1000 8"
            preserveAspectRatio="none"
          >
            <line x1="0" y1="4" x2="1000" y2="4" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
            <line
              ref={lineRef}
              x1="0"
              y1="4"
              x2="1000"
              y2="4"
              stroke="#2563EB"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="1000"
              strokeDashoffset="0"
            />
          </svg>
        </div>

        <div className="mt-8 lg:mt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((item) => (
            <div
              key={item.step}
              className="journey-step rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-3 hover:border-[#2563EB]/50 transition-colors"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] font-mono text-xs font-bold">
                {item.step}
              </span>
              <h3 className="font-display font-bold text-base text-[#0B1220]">{item.title}</h3>
              <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
