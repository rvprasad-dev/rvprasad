'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { cn } from '@/lib/utils';

interface TelemetryEdgeProps {
  readonly sectionCode: string;
  readonly className?: string;
}

export function TelemetryEdge({ sectionCode, className }: TelemetryEdgeProps) {
  const [scrollY, setScrollY] = useState(0);
  const textRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let lastY = window.scrollY;
    let rafId: number | null = null;
    const skewTo =
      !reducedMotion && textRef.current
        ? gsap.quickTo(textRef.current, 'skewX', {
            duration: 0.35,
            ease: 'power3.out',
          })
        : null;

    const resetTimer = { id: 0 as number };

    const update = () => {
      rafId = null;
      const currentY = Math.max(0, Math.round(window.scrollY));
      const delta = currentY - lastY;
      lastY = currentY;
      setScrollY(currentY);

      if (skewTo) {
        const clampedSkew = Math.max(-10, Math.min(10, -delta * 0.18));
        skewTo(clampedSkew);
        window.clearTimeout(resetTimer.id);
        resetTimer.id = window.setTimeout(() => {
          skewTo(0);
        }, 120);
      }
    };

    const onScroll = () => {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(update);
    };

    rafId = window.requestAnimationFrame(update);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(resetTimer.id);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const paddedY = String(scrollY).padStart(4, '0');

  return (
    <span
      ref={textRef}
      aria-hidden="true"
      className={cn(
        'inline-block font-mono text-[10.5px] uppercase tracking-[0.14em] tabular-nums text-[var(--ink-secondary)]/85 will-change-transform',
        className,
      )}
    >
      Y: {paddedY}PX // {sectionCode}
    </span>
  );
}
