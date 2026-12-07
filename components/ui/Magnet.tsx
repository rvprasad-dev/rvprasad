'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface MagnetProps {
  readonly children: ReactNode;
  readonly magnetStrength?: number;
  readonly padding?: number;
  readonly disabled?: boolean;
  readonly className?: string;
}

export function Magnet({
  children,
  magnetStrength = 4,
  padding = 50,
  disabled = false,
  className,
}: MagnetProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, active: false });

  useEffect(() => {
    if (disabled || typeof window === 'undefined') {
      return;
    }

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (!finePointer || reducedMotion) {
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      const el = wrapperRef.current;
      if (!el) {
        return;
      }

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distX = event.clientX - centerX;
      const distY = event.clientY - centerY;

      const withinX = Math.abs(distX) < rect.width / 2 + padding;
      const withinY = Math.abs(distY) < rect.height / 2 + padding;

      if (withinX && withinY) {
        const strength = Math.max(1, magnetStrength);
        setOffset({
          x: distX / strength,
          y: distY / strength,
          active: true,
        });
      } else {
        setOffset((prev) =>
          prev.active ? { x: 0, y: 0, active: false } : prev,
        );
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [disabled, magnetStrength, padding]);

  return (
    <div ref={wrapperRef} className={cn('inline-block', className)}>
      <div
        style={{
          transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
          transition: offset.active
            ? 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="will-change-transform"
      >
        {children}
      </div>
    </div>
  );
}
