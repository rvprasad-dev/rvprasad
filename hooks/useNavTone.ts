'use client';

import { useEffect, useState } from 'react';
import { useTheme } from '@/context/ThemeContext';

export type NavTone = 'light' | 'dark';

const TOP_STRIP_PX = 60;
const CAPSULE_CENTER_Y = 30;

function parseTone(el: Element): NavTone | null {
  const value = el.getAttribute('data-nav-tone');
  if (value === 'light' || value === 'dark') {
    return value;
  }
  return null;
}

export function useNavTone(pathname: string): NavTone {
  const { theme } = useTheme();
  const [observedTone, setObservedTone] = useState<NavTone | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    let observer: IntersectionObserver | null = null;
    let resizeRaf: number | null = null;
    const intersecting = new Set<Element>();

    const resolveTone = () => {
      if (intersecting.size === 0) {
        setObservedTone(null);
        return;
      }

      let bestEl: Element | null = null;
      let bestOverlap = -1;

      for (const el of intersecting) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= CAPSULE_CENTER_Y && rect.bottom >= CAPSULE_CENTER_Y) {
          bestEl = el;
          break;
        }
        const overlap =
          Math.min(rect.bottom, TOP_STRIP_PX) - Math.max(rect.top, 0);
        if (overlap > bestOverlap) {
          bestOverlap = overlap;
          bestEl = el;
        }
      }

      setObservedTone(bestEl ? parseTone(bestEl) : null);
    };

    const connectObserver = () => {
      if (observer) {
        observer.disconnect();
      }
      intersecting.clear();

      const targets = Array.from(document.querySelectorAll('[data-nav-tone]'));
      if (targets.length === 0) {
        return;
      }

      const bottomMargin = Math.max(0, Math.round(window.innerHeight - TOP_STRIP_PX));

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              intersecting.add(entry.target);
            } else {
              intersecting.delete(entry.target);
            }
          }
          resolveTone();
        },
        {
          root: null,
          rootMargin: `0px 0px -${bottomMargin}px 0px`,
          threshold: [0, 0.01],
        },
      );

      for (const target of targets) {
        observer.observe(target);
      }
    };

    connectObserver();

    const handleResize = () => {
      if (resizeRaf !== null) {
        return;
      }
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = null;
        connectObserver();
      });
    };

    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (observer) {
        observer.disconnect();
      }
      if (resizeRaf !== null) {
        window.cancelAnimationFrame(resizeRaf);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [pathname, theme]);

  return observedTone ?? theme;
}
