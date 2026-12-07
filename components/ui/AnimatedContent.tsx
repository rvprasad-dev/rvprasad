'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cn } from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedContentProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly distance?: number;
  readonly duration?: number;
  readonly delay?: number;
  readonly once?: boolean;
}

export function AnimatedContent({
  children,
  className,
  distance = 24,
  duration = 0.65,
  delay = 0,
  once = false,
}: AnimatedContentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') {
      return;
    }

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion) {
      gsap.set(el, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: distance },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'bottom 10%',
            toggleActions: once
              ? 'play none none none'
              : 'play none none reverse',
          },
        },
      );
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [distance, duration, delay, once]);

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}
