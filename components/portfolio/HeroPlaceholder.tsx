'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDownRight01Icon } from '@hugeicons/core-free-icons';
import { AvatarStage } from '@/components/ui/AvatarStage';
import { Magnet } from '@/components/ui/Magnet';
import { SectionHairline } from '@/components/ui/SectionHairline';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { portfolioConfig } from '@/data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function HeroPlaceholder() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const avatarWrapRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { y: 0, scale: 1 },
          {
            y: -64,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          },
        );
      }

      if (avatarWrapRef.current) {
        gsap.fromTo(
          avatarWrapRef.current,
          { y: 0 },
          {
            y: 32,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          },
        );
      }

      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current,
          { opacity: 0.98, y: 0 },
          {
            opacity: 0.85,
            y: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.8,
            },
          },
        );
      }
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleStartProject = () => {
    const target = document.getElementById('contact');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Hero Stage"
      className="relative overflow-hidden border-b border-[var(--border-grid)] pt-24 sm:pt-28"
    >
      {/* Subtle section ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_65%_50%_at_50%_38%,rgba(239,230,213,0.45),transparent_72%)] dark:bg-[radial-gradient(ellipse_62%_48%_at_50%_38%,rgba(168,85,247,0.16),rgba(229,211,179,0.05)_48%,transparent_75%)]"
      />

      <div className="mx-auto flex max-w-6xl flex-col items-center px-4 pb-16 sm:px-8 sm:pb-24">
        {/* Top subtle status bar */}
        <div className="mb-8 flex w-full items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
          <span className="shrink-0">00 // IXORIEE_AI_STUDIO</span>
          <SectionHairline className="hidden flex-1 sm:block" />
        </div>

        {/* Central Focal Stage: Oversized Cinzel PRASAD + Centered AvatarStage */}
        <div className="relative flex w-full items-center justify-center py-6 sm:py-10">
          {/* Ambient Backlight Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[380px] sm:w-[380px]"
            style={{
              background:
                'radial-gradient(circle, rgba(198,168,124,0.22) 0%, transparent 70%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl dark:block sm:h-[420px] sm:w-[420px]"
            style={{
              background:
                'radial-gradient(circle, rgba(168,85,247,0.24) 0%, rgba(229,211,179,0.12) 45%, transparent 74%)',
            }}
          />

          {/* Centered Oversized Cinzel Watermark behind Avatar */}
          <div
            ref={watermarkRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex select-none items-center justify-center overflow-visible"
          >
            <span className="cinzel-hero-watermark whitespace-nowrap text-center text-[clamp(4.5rem,15vw,13rem)] font-extrabold uppercase leading-none tracking-[0.14em]">
              PRASAD
            </span>
          </div>

          {/* Centered Hero Avatar Focal Container */}
          <div
            ref={avatarWrapRef}
            className="relative z-10 w-[260px] sm:w-[320px] md:w-[350px]"
          >
            <AvatarStage
              id="hero-avatar"
              variant="hero"
              tag="Prasad waving hello"
              aspectClass="aspect-[4/5]"
            />
          </div>
        </div>

        {/* Locked Hero Copy + Single SpecularButton CTA positioned cleanly below */}
        <div
          ref={copyRef}
          className="relative z-20 mt-6 flex max-w-3xl flex-col items-center text-center sm:mt-8"
        >
          <h1 className="text-balance text-3xl font-semibold tracking-[-0.04em] text-[var(--ink-primary)] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
            {portfolioConfig.hero.h1}
          </h1>

          <p className="mt-5 max-w-xl text-pretty text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            {portfolioConfig.hero.subheadline}
          </p>

          <div className="mt-8">
            <Magnet magnetStrength={4} padding={50}>
              <SpecularButton onClick={handleStartProject}>
                <span>{portfolioConfig.hero.ctaLabel}</span>
                <HugeiconsIcon
                  icon={ArrowDownRight01Icon}
                  size={16}
                  strokeWidth={1.9}
                />
              </SpecularButton>
            </Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}
