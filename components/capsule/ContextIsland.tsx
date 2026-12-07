'use client';

import { useEffect, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { siteConfig, type RouteId } from '@/config/site';
import { useIsland } from '@/context/IslandContext';
import type { DeliverableId } from '@/data/portfolio';
import { Tray } from './Tray';

interface ContextIslandProps {
  readonly id: string;
  readonly activeSection: RouteId;
  readonly pathname: string;
  readonly currentService: string | null;
  readonly reducedMotion: boolean;
  readonly onAnnounce: (message: string) => void;
  readonly onClose: () => void;
  readonly onNavigateSection: (sectionId: RouteId) => void;
}

const CAPABILITIES: readonly {
  readonly id: DeliverableId;
  readonly label: string;
}[] = [
  { id: 'landing-page', label: 'Landing Pages' },
  { id: 'full-stack', label: 'Full-Stack' },
  { id: 'ai-automation', label: 'AI Workflows' },
];

export function ContextIsland({
  id,
  activeSection,
  pathname,
  currentService,
  reducedMotion,
  onAnnounce,
  onClose,
  onNavigateSection,
}: ContextIslandProps) {
  const { requestDeliverable, requestedDeliverable } = useIsland();
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [istTime, setIstTime] = useState('--:--');

  // Rotate concise builder quotes when viewing #hero context
  useEffect(() => {
    if (activeSection !== 'hero') {
      return;
    }
    const interval = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % siteConfig.heroQuotes.length);
    }, 2600);
    return () => window.clearInterval(interval);
  }, [activeSection]);

  // Live IST clock for #about context
  useEffect(() => {
    if (activeSection !== 'about') {
      return;
    }
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('IST');
      }
    };
    updateClock();
    const interval = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(interval);
  }, [activeSection]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  // STRICT RULE: Contact panel ONLY appears when on #contact
  if (activeSection === 'contact') {
    return (
      <Tray
        id={id}
        pathname={pathname}
        currentService={currentService}
        reducedMotion={reducedMotion}
        onAnnounce={onAnnounce}
        onClose={onClose}
      />
    );
  }

  return (
    <div
      id={id}
      role="group"
      aria-label={siteConfig.copy.openTrayLabel}
      onKeyDown={handleKeyDown}
      className="relative z-10 flex h-full w-full items-center justify-between gap-2 px-1.5"
    >
      {/* #hero Context: Welcome + rotating builder quote + quick jump to Work */}
      {activeSection === 'hero' && (
        <>
          <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFE6D5] text-[#09090B] dark:bg-[#A855F7]/20 dark:text-[#E5D3B3]">
              <Sparkles size={11} strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[10px] font-medium uppercase tracking-[0.08em] opacity-65">
                Welcome · {siteConfig.site.name}
              </p>
              <div className="relative h-[15px] overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <m.p
                    key={quoteIdx}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -5 }}
                    transition={{ duration: reducedMotion ? 0 : 0.22 }}
                    className="truncate text-[12px] font-medium tracking-[-0.01em]"
                  >
                    {siteConfig.heroQuotes[quoteIdx]}
                  </m.p>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('work')}
            className="capsule-control capsule-hit-44 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-[12px] font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--glass-primary-bg)',
              color: 'var(--glass-primary-fg)',
            }}
          >
            <span>Work</span>
            <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
          </button>
        </>
      )}

      {/* #work Context: Flagship IXORIEE highlight + Request a Quote CTA */}
      {activeSection === 'work' && (
        <>
          <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
            <span className="shrink-0 rounded-full border border-[#C6A87C]/50 bg-[#EFE6D5]/70 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#09090B] dark:border-[#A855F7]/50 dark:bg-[#A855F7]/20 dark:text-[#E5D3B3]">
              Flagship
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[12.5px] font-semibold tracking-[0.04em]">
                IXORIEE
              </p>
              <p className="truncate text-[10px] opacity-65">
                AI Creative &amp; Systems Studio
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('contact')}
            className="capsule-control capsule-hit-44 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-[12px] font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--glass-primary-bg)',
              color: 'var(--glass-primary-fg)',
            }}
          >
            <span>Request a Quote</span>
            <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
          </button>
        </>
      )}

      {/* #about Context: Founder status + live IST clock + quick jump to Services */}
      {activeSection === 'about' && (
        <>
          <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[#C6A87C] dark:bg-[#C94A6D]"
            />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[12px] font-medium tracking-[-0.01em]">
                Prasad · Ixoriee AI Studio
              </p>
              <p className="truncate font-mono text-[10px] opacity-65 tabular-nums">
                {istTime} · Principal Architect
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('services')}
            className="capsule-control capsule-hit-44 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-[12px] font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--glass-primary-bg)',
              color: 'var(--glass-primary-fg)',
            }}
          >
            <span>Services</span>
            <ArrowRight size={12} strokeWidth={2} aria-hidden="true" />
          </button>
        </>
      )}

      {/* #services Context: Quick capability pills + Start Scope CTA */}
      {activeSection === 'services' && (
        <>
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pl-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CAPABILITIES.map((cap) => {
              const isSelected = requestedDeliverable === cap.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => {
                    requestDeliverable(cap.id);
                    onNavigateSection('services');
                  }}
                  className="capsule-control shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-all"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--glass-indicator-bg)'
                      : 'var(--glass-circle-bg)',
                    border: isSelected
                      ? '0.5px solid var(--glass-indicator-border)'
                      : '0.5px solid transparent',
                  }}
                >
                  {cap.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('services')}
            className="capsule-control capsule-hit-44 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-[11.5px] font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--glass-primary-bg)',
              color: 'var(--glass-primary-fg)',
            }}
          >
            <span>Start Scope</span>
            <ArrowRight size={11} strokeWidth={2} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
