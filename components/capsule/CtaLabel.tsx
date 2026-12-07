'use client';

import { forwardRef, useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { siteConfig } from '@/config/site';
import { StatusDot } from './StatusDot';

import type { RouteId } from '@/config/site';

interface CtaLabelProps {
  readonly pathname: string;
  readonly activeSection: RouteId;
  readonly ctaText: string;
  readonly nudgeActive: boolean;
  readonly isTrayOpen: boolean;
  readonly trayId: string;
  readonly reducedMotion: boolean;
  readonly onClick: () => void;
}

export const CtaLabel = forwardRef<HTMLButtonElement, CtaLabelProps>(
  function CtaLabel(
    {
      pathname,
      activeSection,
      ctaText,
      nudgeActive,
      isTrayOpen,
      trayId,
      reducedMotion,
      onClick,
    },
    ref,
  ) {
    // -1 means not playing greetings; 0..6 is the active greeting index
    const [greetingIndex, setGreetingIndex] = useState<number>(-1);

    useEffect(() => {
      if (pathname !== '/' || activeSection !== 'hero' || nudgeActive) {
        setGreetingIndex(-1);
        return;
      }

      let alreadySeen = false;
      try {
        alreadySeen =
          window.sessionStorage.getItem(
            siteConfig.greetingTimings.sessionStorageKey,
          ) === '1';
      } catch {
        alreadySeen = false;
      }

      if (alreadySeen) {
        setGreetingIndex(-1);
        return;
      }

      setGreetingIndex(0);

      const total = siteConfig.greetings.length;
      const stepDuration = siteConfig.greetingTimings.displayMs;
      let step = 0;

      const intervalId = window.setInterval(() => {
        step += 1;
        if (step >= total) {
          window.clearInterval(intervalId);
          setGreetingIndex(-1);
          try {
            window.sessionStorage.setItem(
              siteConfig.greetingTimings.sessionStorageKey,
              '1',
            );
          } catch {
            // Ignore storage restrictions
          }
          return;
        }
        setGreetingIndex(step);
      }, stepDuration);

      return () => {
        window.clearInterval(intervalId);
      };
    }, [pathname, activeSection, nudgeActive]);

    const handlePress = () => {
      if (greetingIndex >= 0) {
        setGreetingIndex(-1);
        try {
          window.sessionStorage.setItem(
            siteConfig.greetingTimings.sessionStorageKey,
            '1',
          );
        } catch {
          // Ignore storage restrictions
        }
      }
      onClick();
    };

    const isGreeting = greetingIndex >= 0 && greetingIndex < siteConfig.greetings.length;
    const activeCta = nudgeActive ? siteConfig.nudges.endOfPageCta : ctaText;
    const displayText = isGreeting
      ? siteConfig.greetings[greetingIndex]
      : activeCta;
    const swapDurationSec = reducedMotion
      ? 0
      : siteConfig.greetingTimings.swapMs / 1000;

    return (
      <button
        ref={ref}
        type="button"
        onClick={handlePress}
        aria-expanded={isTrayOpen}
        aria-controls={trayId}
        aria-label={`${siteConfig.copy.openTrayLabel}: ${activeCta}`}
        className="capsule-control capsule-hit-44 relative z-10 flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-full pl-1.5 pr-3 text-left"
      >
        <StatusDot state={siteConfig.status.state} />
        <span className="relative flex min-w-0 flex-1 items-center overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={isGreeting ? `greeting-${greetingIndex}` : `cta-${activeCta}`}
              aria-hidden={isGreeting ? true : undefined}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 }}
              transition={{
                duration: swapDurationSec,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="block w-full truncate text-[13px] font-medium leading-none tracking-[-0.01em]"
            >
              {displayText}
            </m.span>
          </AnimatePresence>
        </span>
      </button>
    );
  },
);
