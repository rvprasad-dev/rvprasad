'use client';

import { useEffect, useState } from 'react';

interface ServiceMatch {
  readonly pathname: string;
  readonly service: string | null;
}

export function useCurrentService(pathname: string): string | null {
  const [match, setMatch] = useState<ServiceMatch>({
    pathname,
    service: null,
  });

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-service]'),
    );

    if (sections.length === 0) {
      return;
    }

    const activeSet = new Set<HTMLElement>();

    const pickService = () => {
      if (activeSet.size === 0) {
        return;
      }
      const viewportMid = window.innerHeight / 2;
      let closest: HTMLElement | null = null;
      let closestDistance = Number.POSITIVE_INFINITY;

      for (const section of activeSet) {
        const rect = section.getBoundingClientRect();
        const center = (rect.top + rect.bottom) / 2;
        const distance = Math.abs(center - viewportMid);
        if (distance < closestDistance) {
          closestDistance = distance;
          closest = section;
        }
      }

      const name = closest?.getAttribute('data-service')?.trim() ?? null;
      setMatch({ pathname, service: name || null });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            activeSet.add(target);
          } else {
            activeSet.delete(target);
          }
        }
        pickService();
      },
      {
        root: null,
        rootMargin: '-48% 0px -48% 0px',
        threshold: 0,
      },
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  return match.pathname === pathname ? match.service : null;
}
