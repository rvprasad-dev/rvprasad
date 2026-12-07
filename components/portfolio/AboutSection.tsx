'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatedContent } from '@/components/ui/AnimatedContent';
import { AvatarStage } from '@/components/ui/AvatarStage';
import { SectionHairline } from '@/components/ui/SectionHairline';
import { StatusMark } from '@/components/ui/StatusMark';
import { portfolioConfig } from '@/data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function AboutSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const avatarParallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const avatar = avatarParallaxRef.current;
    if (!section || !avatar || typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        avatar,
        { y: 18 },
        {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        },
      );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative border-b border-[var(--border-grid)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <AnimatedContent>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              02 // About &amp; Engineering Approach
            </p>
          </div>
          <SectionHairline className="mb-8" />
        </AnimatedContent>

        <div className="relative grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white/70 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85)] dark:border-white/[0.1] dark:bg-white/[0.04] dark:backdrop-blur-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)] lg:grid-cols-12">
          {/* Top 1px specular rim */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#C6A87C]/55 to-transparent dark:via-[#E5D3B3]/45"
          />

          {/* Left Column: Scroll-Scrubbed Avatar Stage */}
          <div className="border-b border-[var(--border-grid)] p-5 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
            <AnimatedContent>
              <div ref={avatarParallaxRef}>
                <AvatarStage
                  id="about-avatar"
                  variant="about"
                  tag="Prasad folding arms and looking toward bio"
                  aspectClass="aspect-[4/5]"
                />
              </div>
            </AnimatedContent>
          </div>

          {/* Right Column: Positioning Statement + Recent Shipments Log */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="border-b border-[var(--border-grid)] p-5 sm:p-8 lg:p-10">
              <AnimatedContent>
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C6A87C] dark:text-[#E5D3B3]">
                  Ixoriee AI Studio · Founder
                </p>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-3xl">
                  {portfolioConfig.about.heading}
                </h2>
                <div className="mt-5 space-y-4 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                  {portfolioConfig.about.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </AnimatedContent>
            </div>

            <div className="p-5 sm:p-8 lg:p-10">
              <AnimatedContent delay={0.08}>
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                    Recent Shipments
                  </span>
                  <span className="font-mono text-[11px] text-[#C6A87C] dark:text-[#E5D3B3]">
                    LOG 01–03
                  </span>
                </div>

                <div className="divide-y divide-[var(--border-grid)] border-y border-[var(--border-grid)]">
                  {portfolioConfig.about.shipments.map((shipment) => (
                    <div
                      key={shipment.index}
                      className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <StatusMark status="done" className="mt-0.5" />
                        <div>
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-mono text-[11px] text-[#C6A87C] dark:text-[#E5D3B3]">
                              {shipment.index}
                            </span>
                            <p className="text-sm font-medium text-[var(--ink-primary)]">
                              {shipment.title}
                            </p>
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                            {shipment.outcome}
                          </p>
                        </div>
                      </div>

                      <span className="pl-6 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] sm:pl-0">
                        {shipment.meta}
                      </span>
                    </div>
                  ))}
                </div>
              </AnimatedContent>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
