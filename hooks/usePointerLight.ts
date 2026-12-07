'use client';

import { useEffect, useState, type RefObject } from 'react';

const REST_X = '20%';
const REST_Y = '16%';

interface UsePointerLightOptions {
  readonly reducedMotion: boolean;
}

export function usePointerLight(
  surfaceRef: RefObject<HTMLElement | null>,
  { reducedMotion }: UsePointerLightOptions,
): boolean {
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el || typeof window === 'undefined') {
      return;
    }

    let touchActive = false;

    const setLightCoords = (clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
      el.style.setProperty('--light-x', `${x.toFixed(1)}%`);
      el.style.setProperty('--light-y', `${y.toFixed(1)}%`);
    };

    const resetLight = () => {
      el.style.setProperty('--light-x', REST_X);
      el.style.setProperty('--light-y', REST_Y);
    };

    const handlePointerDown = (event: PointerEvent) => {
      setIsPressed(true);
      if (event.pointerType === 'touch') {
        touchActive = true;
      }
      setLightCoords(event.clientX, event.clientY);

      if (!reducedMotion && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(6);
        } catch {
          // Ignore vibration permission failures
        }
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' && !touchActive) {
        return;
      }
      setLightCoords(event.clientX, event.clientY);
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        resetLight();
      }
    };

    const handleGlobalRelease = () => {
      setIsPressed(false);
      if (touchActive) {
        touchActive = false;
        resetLight();
      }
    };

    el.addEventListener('pointerdown', handlePointerDown);
    el.addEventListener('pointermove', handlePointerMove);
    el.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerup', handleGlobalRelease, { passive: true });
    window.addEventListener('pointercancel', handleGlobalRelease, { passive: true });

    return () => {
      el.removeEventListener('pointerdown', handlePointerDown);
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerup', handleGlobalRelease);
      window.removeEventListener('pointercancel', handleGlobalRelease);
    };
  }, [surfaceRef, reducedMotion]);

  return isPressed;
}
