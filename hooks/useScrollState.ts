'use client';

import { useEffect, useRef } from 'react';
import { siteConfig } from '@/config/site';

interface UseScrollStateOptions {
  readonly enabled: boolean;
  readonly pathname: string;
  readonly onScrollStart: () => void;
  readonly onMinimise: () => void;
  readonly onRestore: () => void;
  readonly onNearBottom: () => void;
}

export function useScrollState({
  enabled,
  pathname,
  onScrollStart,
  onMinimise,
  onRestore,
  onNearBottom,
}: UseScrollStateOptions): void {
  const callbacksRef = useRef({
    onScrollStart,
    onMinimise,
    onRestore,
    onNearBottom,
  });

  useEffect(() => {
    callbacksRef.current = {
      onScrollStart,
      onMinimise,
      onRestore,
      onNearBottom,
    };
  });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return;
    }

    let lastY = window.scrollY;
    let rafId: number | null = null;

    const { minimiseAfterPx, deltaThresholdPx } = siteConfig.scroll;
    const { bottomThresholdPx } = siteConfig.nudges;

    const handleFrame = () => {
      rafId = null;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastY;
      const absDelta = Math.abs(delta);

      const docEl = document.documentElement;
      const scrollableHeight = docEl.scrollHeight;
      const viewportHeight = window.innerHeight;
      const isScrollablePage = scrollableHeight > viewportHeight + 160;
      const distanceFromBottom = scrollableHeight - (currentY + viewportHeight);

      if (absDelta >= deltaThresholdPx) {
        callbacksRef.current.onScrollStart();
      }

      if (isScrollablePage && distanceFromBottom <= bottomThresholdPx) {
        callbacksRef.current.onNearBottom();
        lastY = currentY;
        return;
      }

      if (currentY <= minimiseAfterPx) {
        callbacksRef.current.onRestore();
        lastY = currentY;
        return;
      }

      if (currentY > minimiseAfterPx) {
        callbacksRef.current.onMinimise();
      }

      lastY = currentY;
    };

    const onScroll = () => {
      if (rafId !== null) {
        return;
      }
      rafId = window.requestAnimationFrame(handleFrame);
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled, pathname]);
}
