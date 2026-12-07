'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useIsland } from '@/context/IslandContext';
import { useTheme } from '@/context/ThemeContext';

const INTERACTIVE_SELECTOR =
  'button, a, input, textarea, select, [role="switch"], [role="radio"], [role="button"], [data-magnetic]';

export function MagneticStarCursor() {
  const { theme, mounted } = useTheme();
  const { previewCursorActive } = useIsland();
  const gradientId = useId();
  const [enabled, setEnabled] = useState(false);

  const starRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const previewActiveRef = useRef(previewCursorActive);

  useEffect(() => {
    previewActiveRef.current = previewCursorActive;
  }, [previewCursorActive]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const mqFine = window.matchMedia('(pointer: fine)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const shouldEnable =
        mqFine.matches && !mqCoarse.matches && !mqReduced.matches;
      setEnabled(shouldEnable);
    };

    evaluate();
    mqFine.addEventListener('change', evaluate);
    mqCoarse.addEventListener('change', evaluate);
    mqReduced.addEventListener('change', evaluate);

    return () => {
      mqFine.removeEventListener('change', evaluate);
      mqCoarse.removeEventListener('change', evaluate);
      mqReduced.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    document.documentElement.classList.add('has-custom-cursor');

    const pointer = { x: -100, y: -100 };
    const ring = { x: -100, y: -100, scale: 1 };
    const star = { x: -100, y: -100, rot: 0, scale: 1 };
    let visible = false;
    let isHovering = false;
    let hoveredEl: HTMLElement | null = null;
    let rafId = 0;

    const setVisibility = (show: boolean) => {
      visible = show;
      const opacity = show ? '1' : '0';
      if (starRef.current) starRef.current.style.opacity = opacity;
      if (ringRef.current) ringRef.current.style.opacity = opacity;
    };

    const handleMouseMove = (event: MouseEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!visible) {
        ring.x = pointer.x;
        ring.y = pointer.y;
        star.x = pointer.x;
        star.y = pointer.y;
        setVisibility(true);
      }

      const target = event.target as HTMLElement | null;
      const interactive = target?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (interactive) {
        isHovering = true;
        hoveredEl = interactive;
      } else {
        isHovering = false;
        hoveredEl = null;
      }
    };

    const handleMouseLeave = () => {
      setVisibility(false);
      isHovering = false;
      hoveredEl = null;
    };

    const handleMouseDown = () => {
      star.scale = 0.82;
    };

    const handleMouseUp = () => {
      star.scale = 1;
    };

    const tick = () => {
      let targetRingX = pointer.x;
      let targetRingY = pointer.y;
      let targetRingScale = 1;
      let targetStarRot = 0;
      let targetStarScale = isHovering ? 1.15 : 1;

      if (isHovering && hoveredEl && document.contains(hoveredEl)) {
        const rect = hoveredEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        // Soft magnetic pull clamped so wide buttons stay natural
        const pullX = Math.max(-18, Math.min(18, (cx - pointer.x) * 0.28));
        const pullY = Math.max(-14, Math.min(14, (cy - pointer.y) * 0.28));

        targetRingX = pointer.x + pullX;
        targetRingY = pointer.y + pullY;
        targetRingScale = 1.44;
        targetStarRot = 45;
      }

      // Inner star follows tightly; outer ring trails smoothly
      star.x += (pointer.x - star.x) * 0.55;
      star.y += (pointer.y - star.y) * 0.55;
      star.rot += (targetStarRot - star.rot) * 0.18;
      star.scale += (targetStarScale - star.scale) * 0.2;

      ring.x += (targetRingX - ring.x) * 0.16;
      ring.y += (targetRingY - ring.y) * 0.16;
      ring.scale += (targetRingScale - ring.scale) * 0.16;

      const showStarAndRing = visible && !previewActiveRef.current;

      if (starRef.current) {
        starRef.current.style.opacity = showStarAndRing ? '1' : '0';
        starRef.current.style.transform = `translate3d(${star.x.toFixed(2)}px, ${star.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${star.rot.toFixed(2)}deg) scale(${star.scale.toFixed(3)})`;
      }

      if (ringRef.current) {
        ringRef.current.style.opacity = showStarAndRing ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${ring.x.toFixed(2)}px, ${ring.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${ring.scale.toFixed(3)})`;
      }

      if (glowRef.current) {
        glowRef.current.style.opacity =
          isHovering && showStarAndRing ? '1' : '0';
        glowRef.current.style.transform = `translate3d(${star.x.toFixed(2)}px, ${star.y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${isHovering ? 1.15 : 0.7})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });

    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  const isDark = mounted ? theme === 'dark' : false;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Interactive Soft Radial Glow */}
      <div
        ref={glowRef}
        className="fixed left-0 top-0 h-14 w-14 rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(229,211,179,0.34) 0%, rgba(168,85,247,0.28) 45%, transparent 74%)'
            : 'radial-gradient(circle, rgba(239,230,213,0.82) 0%, rgba(198,168,124,0.36) 48%, transparent 74%)',
          filter: 'blur(4px)',
        }}
      />

      {/* Outer Trailing Magnetic Ring (36px default) */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-9 w-9 rounded-full opacity-0 transition-[colors,opacity] duration-200 will-change-transform"
        style={{
          border: isDark
            ? '1px solid rgba(229, 211, 179, 0.52)'
            : '1px solid rgba(198, 168, 124, 0.72)',
          boxShadow: isDark
            ? '0 0 14px rgba(168, 85, 247, 0.22)'
            : '0 0 10px rgba(198, 168, 124, 0.18)',
        }}
      />

      {/* Inner 4-Point Concave Star Pointer */}
      <div
        ref={starRef}
        className="fixed left-0 top-0 flex h-5 w-5 items-center justify-center opacity-0 transition-opacity duration-150 will-change-transform"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id={gradientId}
              x1="2"
              y1="2"
              x2="22"
              y2="22"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E5D3B3" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
          </defs>
          <path
            d="M12 1.5C12.85 7.9 16.1 11.15 22.5 12C16.1 12.85 12.85 16.1 12 22.5C11.15 16.1 7.9 12.85 1.5 12C7.9 11.15 11.15 7.9 12 1.5Z"
            fill={isDark ? `url(#${gradientId})` : '#09090B'}
            stroke={isDark ? '#E5D3B3' : '#C6A87C'}
            strokeWidth="0.9"
          />
        </svg>
      </div>
    </div>
  );
}
