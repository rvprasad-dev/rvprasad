'use client';

import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { AnimatedContent } from '@/components/ui/AnimatedContent';
import { Magnet } from '@/components/ui/Magnet';
import { RubberSegment } from '@/components/ui/RubberSegment';
import { SectionHairline } from '@/components/ui/SectionHairline';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { useIsland } from '@/context/IslandContext';
import {
  portfolioConfig,
  type DeliverableId,
  type TimelineId,
} from '@/data/portfolio';
import { cn } from '@/lib/utils';

interface ServicesSectionProps {
  readonly onLockScope: (briefText: string) => void;
}

export function ServicesSection({ onLockScope }: ServicesSectionProps) {
  const { requestedDeliverable: deliverable, requestDeliverable: setDeliverable } =
    useIsland();
  const [timeline, setTimeline] = useState<TimelineId>('48-hours');
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);

  const scope = portfolioConfig.scopeBuilder.resolveScope(
    deliverable,
    timeline,
  );
  const activeTier = portfolioConfig.scopeBuilder.executionTiers[timeline];

  const handleLockScope = () => {
    const briefText = [
      `Scope: ${scope.deliverableLabel} (${scope.timelineLabel})`,
      `Stack: ${scope.stack}`,
      'Key Deliverables:',
      ...scope.deliverables.map((item) => `- ${item}`),
      '',
      'Project Goals: ',
    ].join('\n');

    onLockScope(briefText);
  };

  return (
    <section
      id="services"
      data-service={scope.deliverableLabel}
      className="relative border-b border-[var(--border-grid)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <AnimatedContent>
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
              03 // Services &amp; Scope Builder
            </p>
          </div>
          <SectionHairline className="mb-8" />

          <div className="mb-10 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-4xl">
                Configure Your Build
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[var(--ink-secondary)]">
              Select a deliverable track and target cadence to lock a tailored
              engineering scope.
            </p>
          </div>
        </AnimatedContent>

        <AnimatedContent delay={0.08}>
          <div className="relative grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white/70 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85)] dark:border-white/[0.1] dark:bg-white/[0.04] dark:backdrop-blur-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)] lg:grid-cols-12">
            {/* Top 1px specular highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#C6A87C]/55 to-transparent dark:via-[#D8C5A5]/45"
            />

            {/* Configurator Controls + Execution Tier Card */}
            <div className="flex flex-col justify-between gap-7 border-b border-[var(--border-grid)] p-5 sm:p-8 lg:col-span-6 lg:border-b-0 lg:border-r">
              <div className="space-y-7">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                      Step 01 · Deliverable
                    </label>
                    <span className="font-mono text-[11px] text-[#C6A87C] dark:text-[#9D68E8]">
                      {scope.deliverableLabel}
                    </span>
                  </div>
                  <RubberSegment<DeliverableId>
                    ariaLabel="Select deliverable type"
                    options={portfolioConfig.scopeBuilder.deliverableOptions}
                    value={deliverable}
                    onChange={setDeliverable}
                  />
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                      Step 02 · Timeline
                    </label>
                    <span className="font-mono text-[11px] text-[#C6A87C] dark:text-[#9D68E8]">
                      {scope.timelineLabel}
                    </span>
                  </div>
                  <RubberSegment<TimelineId>
                    ariaLabel="Select project timeline"
                    options={portfolioConfig.scopeBuilder.timelineOptions}
                    value={timeline}
                    onChange={setTimeline}
                  />
                </div>
              </div>

              {/* Execution Tier Card filling vertical alignment cleanly */}
              <div className="relative overflow-hidden rounded-xl border border-[#E4E4E7] bg-white/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85)] sm:p-5 dark:border-white/[0.1] dark:bg-white/[0.04] dark:backdrop-blur-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#C6A87C]/50 to-transparent dark:via-[#9D68E8]/55"
                />
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={timeline}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
                    transition={{ duration: reducedMotion ? 0 : 0.18 }}
                    className="space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em]',
                          timeline === '24-hours'
                            ? 'border-[#C6A87C]/65 bg-[#EFE6D5]/75 text-[#09090B] dark:border-[#9D68E8]/60 dark:bg-[#9D68E8]/20 dark:text-[#D8C5A5]'
                            : 'border-[#C6A87C]/45 bg-[#EFE6D5]/50 text-[#09090B] dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-[#D8C5A5]',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            timeline === '24-hours'
                              ? 'bg-[#C6A87C] dark:bg-[#C94A6D]'
                              : 'bg-[#C6A87C] dark:bg-[#9D68E8]',
                          )}
                        />
                        {activeTier.badge}
                      </span>
                      <span className="font-mono text-[10.5px] text-[var(--ink-secondary)]">
                        {scope.timelineLabel}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--ink-primary)] sm:text-[13px]">
                      {activeTier.description}
                    </p>

                    <p className="font-mono text-[10.5px] text-[var(--ink-secondary)]">
                      {activeTier.note}
                    </p>
                  </m.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Dynamic Summary Panel */}
            <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between border-b border-[var(--border-grid)] pb-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)]">
                    Scope Summary
                  </span>
                  <span className="rounded-md border border-[#C6A87C]/45 bg-[#EFE6D5]/60 px-2 py-0.5 font-mono text-[11px] text-[#09090B] dark:border-[#9D68E8]/40 dark:bg-[#9D68E8]/15 dark:text-[#D8C5A5]">
                    {scope.deliverableLabel} · {scope.timelineLabel}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[var(--ink-primary)] sm:text-[15px]">
                  {scope.summary}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {scope.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)]"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-[#C6A87C]/45 bg-[#EFE6D5]/60 text-[#09090B] dark:border-[#9D68E8]/40 dark:bg-[#9D68E8]/15 dark:text-[#9D68E8]">
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          size={10}
                          strokeWidth={2.2}
                        />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Continuously Moving Horizontal Tech Stack Marquee */}
                <div className="mt-6 border-t border-[var(--border-grid)] pt-4">
                  <div
                    className="group relative w-full overflow-hidden py-1"
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
                      maskImage:
                        'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
                    }}
                  >
                    <div className="flex w-max items-center gap-2.5 animate-tech-marquee will-change-transform">
                      {[
                        ...portfolioConfig.scopeBuilder.marqueeStack,
                        ...portfolioConfig.scopeBuilder.marqueeStack,
                      ].map((tech, idx) => (
                        <span
                          key={`${tech}-${idx}`}
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white/70 px-3 py-1 font-mono text-[11px] text-[var(--ink-primary)] backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.04]"
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              idx % 3 === 0
                                ? 'bg-[#C6A87C] dark:bg-[#9D68E8]'
                                : idx % 3 === 1
                                  ? 'bg-[#09090B]/60 dark:bg-[#D8C5A5]'
                                  : 'bg-[#C6A87C]/80 dark:bg-[#C94A6D]',
                            )}
                          />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Magnet magnetStrength={4} padding={50}>
                  <SpecularButton onClick={handleLockScope}>
                    <span>Lock This Scope</span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={16}
                      strokeWidth={1.9}
                    />
                  </SpecularButton>
                </Magnet>
              </div>
            </div>
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
