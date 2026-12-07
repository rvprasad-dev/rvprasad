'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface SectionHairlineProps {
  readonly className?: string;
}

export function SectionHairline({ className }: SectionHairlineProps) {
  const lineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el || typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion) {
      gsap.set(el, { scaleX: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            toggleActions: 'play none none reverse',
          },
        },
      );
    }, lineRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={lineRef}
      aria-hidden="true"
      className={cn(
        'h-px w-full origin-left will-change-transform',
        'bg-gradient-to-r from-[#C6A87C]/60 via-[#E4E4E7] to-transparent',
        'dark:from-[#E5D3B3]/40 dark:via-[#A855F7]/35 dark:to-transparent',
        className,
      )}
    />
  );
}
