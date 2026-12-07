'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon, Cancel01Icon } from '@hugeicons/core-free-icons';
import { AnimatedContent } from '@/components/ui/AnimatedContent';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { SectionHairline } from '@/components/ui/SectionHairline';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { portfolioConfig, type CaseStudy } from '@/data/portfolio';
import { SnellenbergWorkList } from './SnellenbergWorkList';

export function WorkSection() {
  const [activeStudy, setActiveStudy] = useState<CaseStudy | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);

  const handleOpenStudy = (study: CaseStudy) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setActiveStudy(study);
  };

  const handleClose = () => {
    setActiveStudy(null);
    window.requestAnimationFrame(() => {
      lastFocusedRef.current?.focus();
    });
  };

  useEffect(() => {
    if (!activeStudy) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeStudy]);

  return (
    <section
      id="work"
      className="relative border-b border-[var(--border-grid)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <AnimatedContent>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              01 // Selected Work
            </p>
          </div>
          <SectionHairline className="mb-8" />

          <div className="mb-10 sm:mb-12">
            <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
              Case Studies
            </h2>
          </div>
        </AnimatedContent>

        <AnimatedContent delay={0.06}>
          <SnellenbergWorkList
            studies={portfolioConfig.caseStudies}
            onSelect={handleOpenStudy}
          />
        </AnimatedContent>
      </div>

      {/* GlassSurface Case Study Drawer */}
      <AnimatePresence>
        {activeStudy && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <m.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
              onClick={handleClose}
              aria-hidden="true"
              className="fixed inset-0 bg-black/35 backdrop-blur-[3px] dark:bg-black/65"
            />

            {/* Slide-over Panel */}
            <m.aside
              key="drawer-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-study-drawer-title"
              initial={reducedMotion ? { x: 0 } : { x: '100%' }}
              animate={{ x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { x: '100%' }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 360, damping: 34 }
              }
              className="relative z-10 h-full w-full max-w-xl p-2 sm:p-4"
            >
              <GlassSurface className="h-full rounded-2xl">
                <div className="flex h-full flex-col overflow-y-auto p-5 sm:p-8">
                  {/* Drawer Header */}
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--border-grid)] pb-5">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C6A87C] dark:text-[#E5D3B3]">
                        {activeStudy.index} · {activeStudy.category}
                      </p>
                      <h3
                        id="case-study-drawer-title"
                        className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-3xl"
                      >
                        {activeStudy.title}
                      </h3>
                      <p className="mt-1.5 font-mono text-[11px] tracking-[0.1em] text-[var(--ink-secondary)]">
                        {activeStudy.meta}
                      </p>
                    </div>

                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={handleClose}
                      aria-label="Close case study drawer"
                      className="flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-grid)] bg-[var(--well)] text-[var(--ink-primary)] transition-colors hover:border-[#C6A87C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] dark:hover:border-[#A855F7]/60"
                    >
                      <HugeiconsIcon
                        icon={Cancel01Icon}
                        size={18}
                        strokeWidth={1.8}
                      />
                    </button>
                  </div>

                  {/* Drawer Body */}
                  <div className="flex-1 space-y-7 py-6">
                    <div>
                      <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                        The Problem
                      </h4>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-primary)] sm:text-[15px]">
                        {activeStudy.problem}
                      </p>
                    </div>

                    <div className="border-t border-[var(--border-grid)] pt-6">
                      <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                        System Architecture
                      </h4>
                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-primary)] sm:text-[15px]">
                        {activeStudy.architecture}
                      </p>
                    </div>

                    <div className="border-t border-[var(--border-grid)] pt-6">
                      <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                        Key Metrics
                      </h4>
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {activeStudy.metrics.map((metric) => (
                          <div
                            key={metric.label}
                            className="rounded-lg border border-[var(--border-grid)] bg-[var(--well)] p-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]"
                          >
                            <p className="text-xl font-semibold tracking-[-0.02em] text-[#09090B] dark:text-[#A855F7]">
                              {metric.value}
                            </p>
                            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--ink-secondary)]">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[var(--border-grid)] pt-6">
                      <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                        Tech Stack
                      </h4>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {activeStudy.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-[var(--border-grid)] bg-[var(--well)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-primary)] dark:border-white/[0.08] dark:bg-white/[0.04]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Drawer Footer */}
                  <div className="border-t border-[var(--border-grid)] pt-5">
                    <SpecularButton
                      href={activeStudy.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full"
                    >
                      <span>Live Preview</span>
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        size={16}
                        strokeWidth={1.9}
                      />
                    </SpecularButton>
                  </div>
                </div>
              </GlassSurface>
            </m.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
