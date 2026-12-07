'use client';

import { forwardRef } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { Home, Laptop, Phone, Settings, User } from 'lucide-react';
import type { RouteIconName } from '@/config/site';

export function RouteIcon({ name }: { readonly name: RouteIconName }) {
  switch (name) {
    case 'home':
      return <Home size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'laptop':
      return <Laptop size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'user':
      return <User size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'settings':
      return <Settings size={15} strokeWidth={1.75} aria-hidden="true" />;
    case 'phone':
      return <Phone size={15} strokeWidth={1.75} aria-hidden="true" />;
  }
}

interface EmblemProps {
  readonly icon: RouteIconName;
  readonly isDockOpen: boolean;
  readonly isMinimised: boolean;
  readonly scrollProgress: number;
  readonly isGlowing: boolean;
  readonly glowKey: number;
  readonly tone: 'light' | 'dark';
  readonly dockId: string;
  readonly label: string;
  readonly reducedMotion: boolean;
  readonly onClick: () => void;
}

const RING_RADIUS = 14.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const Emblem = forwardRef<HTMLButtonElement, EmblemProps>(
  function Emblem(
    {
      icon,
      isDockOpen,
      isMinimised,
      scrollProgress,
      isGlowing,
      glowKey,
      tone,
      dockId,
      label,
      reducedMotion,
      onClick,
    },
    ref,
  ) {
    const clampedProgress = Math.min(1, Math.max(0, scrollProgress));
    const dashOffset = RING_CIRCUMFERENCE * (1 - clampedProgress);
    const isDark = tone === 'dark';

    return (
      <m.button
        ref={ref}
        type="button"
        onClick={onClick}
        aria-expanded={isDockOpen}
        aria-controls={dockId}
        aria-label={label}
        animate={
          !reducedMotion && isGlowing
            ? { scale: [1, 1.15, 1] }
            : { scale: 1 }
        }
        transition={{
          type: 'tween',
          duration: 0.42,
          times: [0, 0.35, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        className="capsule-control capsule-hit-44 relative z-10 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-200"
        style={{
          color: 'var(--glass-fg)',
          backgroundColor: isMinimised
            ? 'transparent'
            : 'var(--glass-circle-bg)',
        }}
      >
        {/* 1-second luminous glow pulse on active section transition */}
        <AnimatePresence>
          {isGlowing && !reducedMotion && (
            <m.span
              key={`glow-${glowKey}`}
              aria-hidden="true"
              initial={{ opacity: 0.85, scale: 0.88 }}
              animate={{ opacity: 0, scale: 1.48 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background: isDark
                  ? 'radial-gradient(circle, rgba(157,104,232,0.42) 0%, rgba(201,74,109,0.28) 54%, transparent 78%)'
                  : 'radial-gradient(circle, rgba(198,168,124,0.62) 0%, rgba(239,230,213,0.55) 54%, transparent 78%)',
                boxShadow: isDark
                  ? '0 0 14px rgba(157, 104, 232, 0.48), 0 0 8px rgba(201, 74, 109, 0.3)'
                  : '0 0 14px rgba(198, 168, 124, 0.55)',
              }}
            />
          )}
        </AnimatePresence>

        {/* Thin SVG circular scroll-progress ring */}
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        >
          <circle
            cx="16"
            cy="16"
            r={RING_RADIUS}
            fill="none"
            stroke={isDark ? 'rgba(255,255,255,0.16)' : 'rgba(9,9,11,0.12)'}
            strokeWidth="1.25"
          />
          <circle
            cx="16"
            cy="16"
            r={RING_RADIUS}
            fill="none"
            stroke={
              isGlowing
                ? isDark
                  ? '#C94A6D'
                  : '#C6A87C'
                : isDark
                  ? '#9D68E8'
                  : '#C6A87C'
            }
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            style={{
              transition: 'stroke 300ms ease, stroke-dashoffset 120ms linear',
            }}
          />
        </svg>

        {/* Dynamic section icon morph */}
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={icon}
            initial={
              reducedMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.7 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.7 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 flex items-center justify-center"
            style={{ color: 'var(--glass-fg)' }}
          >
            <RouteIcon name={icon} />
          </m.span>
        </AnimatePresence>
      </m.button>
    );
  },
);
