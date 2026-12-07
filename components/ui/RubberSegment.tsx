'use client';

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface RubberSegmentOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
  readonly hint?: string;
}

interface RubberSegmentProps<T extends string = string> {
  readonly options: readonly RubberSegmentOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly ariaLabel: string;
  readonly className?: string;
}

const RUBBER_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
  mass: 0.85,
};

export function RubberSegment<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: RubberSegmentProps<T>) {
  const groupId = useId();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);

  const [isDragging, setIsDragging] = useState(false);
  const [stretchKey, setStretchKey] = useState(0);

  const selectOption = (next: T) => {
    if (next !== value) {
      setStretchKey((k) => k + 1);
      onChange(next);
    }
  };

  const resolveOptionAtClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track || options.length === 0) {
      return;
    }
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) {
      return;
    }
    const ratio = Math.min(0.9999, Math.max(0, (clientX - rect.left) / rect.width));
    const idx = Math.floor(ratio * options.length);
    const matched = options[idx];
    if (matched) {
      selectOption(matched.value);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    resolveOptionAtClientX(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) {
      return;
    }
    resolveOptionAtClientX(event.clientX);
  };

  const handlePointerEnd = () => {
    setIsDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = options.findIndex((opt) => opt.value === value);
    if (currentIndex < 0) {
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIdx = (currentIndex + 1) % options.length;
      selectOption(options[nextIdx].value);
      itemRefs.current[nextIdx]?.focus();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIdx = (currentIndex - 1 + options.length) % options.length;
      selectOption(options[prevIdx].value);
      itemRefs.current[prevIdx]?.focus();
    }
  };

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      className={cn(
        'relative grid touch-pan-y select-none grid-flow-col auto-cols-fr rounded-xl border border-[var(--border-grid)] bg-[var(--well)] p-1',
        'dark:bg-[#111115] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]',
        className,
      )}
    >
      {options.map((option, index) => {
        const isSelected = option.value === value;

        return (
          <button
            key={option.value}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => selectOption(option.value)}
            className={cn(
              'relative z-10 flex min-h-[44px] cursor-pointer flex-col items-center justify-center rounded-lg px-2.5 py-2 text-center transition-colors sm:px-4',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
              isSelected
                ? 'text-[var(--ink-primary)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
            )}
          >
            {isSelected && (
              <m.span
                layoutId={`rubber-segment-${groupId}`}
                transition={reducedMotion ? { duration: 0 } : RUBBER_SPRING}
                className="pointer-events-none absolute inset-0 z-0 rounded-lg"
              >
                <m.span
                  key={stretchKey}
                  initial={false}
                  animate={
                    reducedMotion
                      ? { scaleX: 1, scaleY: 1 }
                      : {
                          scaleX: isDragging ? [1, 1.07, 1] : [1, 1.05, 1],
                          scaleY: isDragging ? [1, 0.93, 1] : [1, 0.95, 1],
                        }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                  }
                  className={cn(
                    'block h-full w-full rounded-lg border',
                    'border-[#C6A87C]/55 bg-white shadow-[0_2px_8px_rgba(198,168,124,0.18),inset_0_1px_0_0_rgba(255,255,255,0.9)]',
                    'dark:border-[#A855F7]/50 dark:bg-white/[0.06] dark:backdrop-blur-xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),0_0_18px_rgba(168,85,247,0.2)]',
                  )}
                />
              </m.span>
            )}

            <span className="relative z-10 text-xs font-medium tracking-[-0.01em] sm:text-sm">
              {option.label}
            </span>
            {option.hint && (
              <span className="relative z-10 mt-0.5 hidden font-mono text-[10px] text-[var(--ink-secondary)] sm:block">
                {option.hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
