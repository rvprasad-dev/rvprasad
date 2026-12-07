'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { m, useReducedMotion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { useIsland } from '@/context/IslandContext';
import type { CaseStudy } from '@/data/portfolio';
import { cn } from '@/lib/utils';

interface SnellenbergWorkListProps {
  readonly studies: readonly CaseStudy[];
  readonly onSelect: (study: CaseStudy) => void;
}

const subscribeNoop = () => () => {};

const TONE_STYLES: Record<
  CaseStudy['previewTone'],
  {
    readonly bg: string;
    readonly glow: string;
    readonly badge: string;
    readonly bar: string;
  }
> = {
  purple: {
    bg: 'from-[#161224] via-[#111115] to-[#09090B]',
    glow: 'radial-gradient(circle at 75% 22%, rgba(157,104,232,0.34), transparent 62%)',
    badge: 'border-[#9D68E8]/45 bg-[#9D68E8]/15 text-[#D8C5A5]',
    bar: 'bg-gradient-to-r from-[#9D68E8] via-[#C94A6D] to-[#D8C5A5]',
  },
  champagne: {
    bg: 'from-[#1B1813] via-[#121216] to-[#09090B]',
    glow: 'radial-gradient(circle at 75% 22%, rgba(216,197,165,0.28), transparent 62%)',
    badge: 'border-[#D8C5A5]/40 bg-[#D8C5A5]/15 text-[#D8C5A5]',
    bar: 'bg-gradient-to-r from-[#D8C5A5] via-[#C6A87C] to-[#9D68E8]',
  },
  cherry: {
    bg: 'from-[#1E1218] via-[#111115] to-[#09090B]',
    glow: 'radial-gradient(circle at 75% 22%, rgba(201,74,109,0.3), transparent 62%)',
    badge: 'border-[#C94A6D]/45 bg-[#C94A6D]/15 text-[#ECECEF]',
    bar: 'bg-gradient-to-r from-[#C94A6D] via-[#9D68E8] to-[#D8C5A5]',
  },
  obsidian: {
    bg: 'from-[#15151C] via-[#101014] to-[#09090B]',
    glow: 'radial-gradient(circle at 75% 22%, rgba(157,104,232,0.24), transparent 62%)',
    badge: 'border-white/20 bg-white/[0.08] text-[#ECECEF]',
    bar: 'bg-gradient-to-r from-[#ECECEF]/75 via-[#9D68E8] to-[#D8C5A5]',
  },
};

function PreviewArtwork({
  study,
  compact = false,
}: {
  readonly study: CaseStudy;
  readonly compact?: boolean;
}) {
  const tone = TONE_STYLES[study.previewTone];

  return (
    <div
      className={cn(
        'pointer-events-none select-none relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br text-[#FAFAFA]',
        tone.bg,
        compact ? 'p-4' : 'p-6',
      )}
    >
      {/* Ambient radial lighting */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: tone.glow }}
      />

      {/* Top specular 1px line */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* Top Tag & Index */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
        <span
          className={cn(
            'rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em]',
            tone.badge,
          )}
        >
          {study.previewTag}
        </span>
        <span className="font-mono text-[10px] text-white/55">
          {study.index}
        </span>
      </div>

      {/* Middle Architectural UI Wireframe Card */}
      <div className="pointer-events-none relative z-10 my-auto rounded-xl border border-white/[0.1] bg-white/[0.04] p-3.5 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C94A6D]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#D8C5A5]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#9D68E8]" />
          </div>
          <span className="font-mono text-[9.5px] text-[#D8C5A5]">
            {study.previewMetric}
          </span>
        </div>

        <p
          className={cn(
            'mt-2.5 font-semibold tracking-[-0.02em] text-white',
            compact ? 'text-sm' : 'text-base',
          )}
        >
          {study.title}
        </p>
        <p className="mt-0.5 text-[11px] leading-snug text-white/65">
          {study.previewHeadline}
        </p>

        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div className={cn('h-full w-3/4 rounded-full', tone.bar)} />
        </div>
      </div>

      {/* Bottom Stack Micro-Badges */}
      <div className="pointer-events-none relative z-10 flex flex-wrap items-center gap-1.5">
        {study.stack.slice(0, 3).map((tech) => (
          <span
            key={tech}
            className="rounded border border-white/[0.1] bg-white/[0.05] px-2 py-0.5 font-mono text-[9.5px] text-white/75"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SnellenbergWorkList({
  studies,
  onSelect,
}: SnellenbergWorkListProps) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);
  const { setPreviewCursorActive } = useIsland();
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const [modal, setModal] = useState<{
    readonly active: boolean;
    readonly index: number;
  }>({ active: false, index: 0 });
  const [tappedId, setTappedId] = useState<string | null>(
    studies[0]?.id ?? null,
  );
  const [isFinePointer, setIsFinePointer] = useState(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const moveModalX = useRef<gsap.QuickToFunc | null>(null);
  const moveModalY = useRef<gsap.QuickToFunc | null>(null);
  const moveBadgeX = useRef<gsap.QuickToFunc | null>(null);
  const moveBadgeY = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const mqFine = window.matchMedia('(pointer: fine)');
    const update = () => setIsFinePointer(mqFine.matches);
    update();
    mqFine.addEventListener('change', update);
    return () => mqFine.removeEventListener('change', update);
  }, []);

  // Initialize GSAP quickTo once on mount
  useEffect(() => {
    if (!modalRef.current || !badgeRef.current) {
      return;
    }

    gsap.set(modalRef.current, { xPercent: -50, yPercent: -50 });
    gsap.set(badgeRef.current, { xPercent: -50, yPercent: -50 });

    moveModalX.current = gsap.quickTo(modalRef.current, 'x', {
      duration: 0.45,
      ease: 'power3.out',
    });
    moveModalY.current = gsap.quickTo(modalRef.current, 'y', {
      duration: 0.45,
      ease: 'power3.out',
    });
    moveBadgeX.current = gsap.quickTo(badgeRef.current, 'x', {
      duration: 0.25,
      ease: 'power3.out',
    });
    moveBadgeY.current = gsap.quickTo(badgeRef.current, 'y', {
      duration: 0.25,
      ease: 'power3.out',
    });
  }, []);

  const isPreviewOpen = isFinePointer && modal.active;

  // Coordinate with MagneticStarCursor so View badge doesn't overlap star cursor
  useEffect(() => {
    setPreviewCursorActive(isPreviewOpen);
  }, [isPreviewOpen, setPreviewCursorActive]);

  useEffect(() => {
    return () => {
      setPreviewCursorActive(false);
    };
  }, [setPreviewCursorActive]);

  const moveItems = (clientX: number, clientY: number) => {
    if (!isFinePointer || reducedMotion) {
      return;
    }
    moveModalX.current?.(clientX);
    moveModalY.current?.(clientY);
    moveBadgeX.current?.(clientX);
    moveBadgeY.current?.(clientY);
  };

  return (
    <div className="relative">
      {/* Full-Width Horizontal Project Rows: Parent-level hover state ownership */}
      <ul
        onMouseMove={(event) => {
          moveItems(event.clientX, event.clientY);
        }}
        onMouseLeave={() => {
          setModal((prev) => ({ ...prev, active: false }));
        }}
        className="divide-y divide-[var(--border-grid)] border-y border-[var(--border-grid)]"
      >
        {studies.map((study, index) => {
          const isHovered = modal.active && modal.index === index;
          const isMobileOpen = tappedId === study.id;

          return (
            <li
              key={study.id}
              onMouseEnter={(event) => {
                if (isFinePointer) {
                  moveItems(event.clientX, event.clientY);
                  setModal({ active: true, index });
                }
              }}
              className="group relative transition-colors duration-300"
            >
              <button
                type="button"
                onClick={() => {
                  if (!isFinePointer) {
                    if (tappedId !== study.id) {
                      setTappedId(study.id);
                      return;
                    }
                  }
                  onSelect(study);
                }}
                className={cn(
                  'flex w-full cursor-pointer flex-col gap-3 px-2 py-7 text-left transition-all duration-300 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-9',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-inset',
                  isHovered
                    ? 'bg-[var(--well)]/65 dark:bg-white/[0.03]'
                    : 'hover:bg-[var(--well)]/40 dark:hover:bg-white/[0.02]',
                )}
              >
                {/* Left: Index + Bold Sans Title */}
                <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                  <span
                    className={cn(
                      'shrink-0 font-mono text-xs tracking-[0.12em] transition-transform duration-300',
                      isHovered
                        ? 'text-[#C6A87C] dark:text-[#D8C5A5]'
                        : 'text-[var(--ink-secondary)]',
                    )}
                  >
                    {study.index}
                  </span>
                  <h3
                    className={cn(
                      'truncate text-2xl font-semibold tracking-[-0.035em] text-[var(--ink-primary)] transition-transform duration-300 sm:text-4xl',
                      isHovered && !reducedMotion && 'translate-x-2',
                    )}
                  >
                    {study.title}
                  </h3>
                </div>

                {/* Right: Role/Category + Stack */}
                <div
                  className={cn(
                    'flex shrink-0 flex-col items-start gap-1 pl-8 transition-transform duration-300 sm:items-end sm:pl-0',
                    isHovered && !reducedMotion && '-translate-x-2',
                  )}
                >
                  <span className="text-xs font-medium text-[var(--ink-primary)] sm:text-sm">
                    {study.category}
                  </span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--ink-secondary)]">
                    {study.meta}
                  </span>
                </div>
              </button>

              {/* Touch / Mobile Inline Preview Fallback (No Cursor Tracking) */}
              {!isFinePointer && (
                <div className="px-2 pb-5 md:hidden">
                  {isMobileOpen && (
                    <div className="overflow-hidden rounded-xl border border-[var(--border-grid)] shadow-sm">
                      <div className="h-48 w-full">
                        <PreviewArtwork study={study} compact />
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelect(study)}
                        className="flex min-h-[44px] w-full items-center justify-between border-t border-white/10 bg-[#09090B] px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#FAFAFA] dark:bg-[#111115]"
                      >
                        <span>Inspect Case Study</span>
                        <HugeiconsIcon
                          icon={ArrowUpRight01Icon}
                          size={14}
                          strokeWidth={1.8}
                        />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {/* Portaled Desktop Floating Preview Modal + View Badge (escapes GSAP ancestor transforms) */}
      {isClient &&
        createPortal(
          <>
            {/* Outer wrapper purely positioned by GSAP quickTo (fixed to viewport) */}
            <div
              ref={modalRef}
              aria-hidden="true"
              className="pointer-events-none fixed left-0 top-0 z-[60] select-none"
            >
              <m.div
                initial={false}
                animate={{
                  scale: isPreviewOpen ? 1 : 0,
                  opacity: isPreviewOpen ? 1 : 0,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.34, ease: [0.76, 0, 0.24, 1] }
                }
                className="pointer-events-none h-[272px] w-[348px] select-none overflow-hidden rounded-2xl border border-[#C6A87C]/45 bg-[#09090B] shadow-[0_28px_64px_-12px_rgba(0,0,0,0.45)] dark:border-white/[0.16] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.8),0_0_36px_rgba(157,104,232,0.18)]"
              >
                {/* Vertically stacked preview slides */}
                <div
                  className="pointer-events-none h-full w-full select-none will-change-transform"
                  style={{
                    transform: `translate3d(0, -${modal.index * 100}%, 0)`,
                    transition: reducedMotion
                      ? 'none'
                      : 'transform 0.45s cubic-bezier(0.76, 0, 0.24, 1)',
                  }}
                >
                  {studies.map((study) => (
                    <div
                      key={study.id}
                      className="pointer-events-none h-full w-full select-none"
                    >
                      <PreviewArtwork study={study} />
                    </div>
                  ))}
                </div>
              </m.div>
            </div>

            {/* Centered Circular "View" Cursor Badge (tracks faster for parallax depth) */}
            <div
              ref={badgeRef}
              aria-hidden="true"
              className="pointer-events-none fixed left-0 top-0 z-[61] select-none"
            >
              <m.div
                initial={false}
                animate={{
                  scale: isPreviewOpen ? 1 : 0,
                  opacity: isPreviewOpen ? 1 : 0,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.28, ease: [0.76, 0, 0.24, 1] }
                }
                className={cn(
                  'pointer-events-none flex h-[72px] w-[72px] select-none items-center justify-center rounded-full text-xs font-medium tracking-[0.04em]',
                  'border border-[#C6A87C]/70 bg-[#09090B] text-[#EFE6D5] shadow-[0_12px_32px_rgba(0,0,0,0.28)]',
                  'dark:border-[#D8C5A5]/45 dark:bg-[#9D68E8] dark:text-[#FAFAFA] dark:shadow-[0_0_24px_rgba(157,104,232,0.5)]',
                )}
              >
                View
              </m.div>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}
