'use client';

import { useEffect, useState } from 'react';
import type { RouteId } from '@/config/site';

const SECTION_IDS: readonly RouteId[] = [
  'hero',
  'work',
  'about',
  'services',
  'contact',
];

export interface ActiveSectionState {
  readonly activeSection: RouteId;
  readonly scrollProgress: number;
  readonly scrollY: number;
}

export function useActiveSection(pathname: string): ActiveSectionState {
  const [activeSection, setActiveSection] = useState<RouteId>('hero');
  const [scrollMetrics, setScrollMetrics] = useState<{
    progress: number;
    scrollY: number;
  }>({ progress: 0, scrollY: 0 });

  useEffect(() => {
    if (typeof window === 'undefined' || pathname !== '/') {
      return;
    }

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    if (elements.length === 0) {
      return;
    }

    const visibleRatios = new Map<RouteId, number>();

    const resolveActive = () => {
      const scrollY = window.scrollY;
      if (scrollY < 48) {
        setActiveSection('hero');
        return;
      }

      const viewportMid = window.innerHeight * 0.42;
      let bestId: RouteId = 'hero';
      let bestScore = -Infinity;

      for (const el of elements) {
        const id = el.id as RouteId;
        const rect = el.getBoundingClientRect();
        const isInBand = rect.top <= viewportMid && rect.bottom >= viewportMid;
        const ratio = visibleRatios.get(id) ?? 0;

        // Prioritize the section crossing the upper-middle focal band
        const distFromMid = Math.abs((rect.top + rect.bottom) / 2 - viewportMid);
        const score = (isInBand ? 1000 : 0) + ratio * 100 - distFromMid * 0.05;

        if (score > bestScore) {
          bestScore = score;
          bestId = id;
        }
      }

      setActiveSection(bestId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as RouteId;
          visibleRatios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        resolveActive();
      },
      {
        root: null,
        rootMargin: '-15% 0px -35% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    let rafId: number | null = null;
    const updateScroll = () => {
      rafId = null;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const currentY = Math.max(0, window.scrollY);
      const progress = Math.min(1, Math.max(0, currentY / maxScroll));
      setScrollMetrics({ progress, scrollY: Math.round(currentY) });
      resolveActive();
    };

    const onScroll = () => {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [pathname]);

  const resolvedActiveSection =
    pathname !== '/'
      ? (SECTION_IDS.find((id) => pathname.includes(id)) ?? 'hero')
      : activeSection;

  return {
    activeSection: resolvedActiveSection,
    scrollProgress: scrollMetrics.progress,
    scrollY: scrollMetrics.scrollY,
  };
}
