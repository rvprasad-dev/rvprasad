'use client';

import { useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowRight01Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';

export interface FlowingMenuItem {
  readonly id: string;
  readonly index: string;
  readonly title: string;
  readonly meta: string;
  readonly category?: string;
}

interface FlowingMenuProps {
  readonly items: readonly FlowingMenuItem[];
  readonly onSelect?: (item: FlowingMenuItem) => void;
  readonly align?: 'left' | 'center';
  readonly showIndex?: boolean;
  readonly showArrow?: boolean;
  readonly bandInset?: number;
  readonly bandRadius?: number;
  readonly className?: string;
}

export function FlowingMenu({
  items,
  onSelect,
  align = 'left',
  showIndex = true,
  showArrow = true,
  bandInset = 4,
  bandRadius = 8,
  className,
}: FlowingMenuProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  return (
    <div
      role="list"
      className={cn(
        'w-full border-t border-[var(--border-grid)]',
        className,
      )}
    >
      {items.map((item) => {
        const isActive = hoveredId === item.id;

        return (
          <div
            key={item.id}
            role="listitem"
            className="relative border-b border-[var(--border-grid)]"
          >
            {/* Hover / Focus Marquee Band */}
            <m.div
              aria-hidden="true"
              initial={false}
              animate={{
                opacity: isActive ? 1 : 0,
                scaleY: isActive ? 1 : 0.84,
              }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
              style={{
                top: bandInset,
                right: bandInset,
                bottom: bandInset,
                left: bandInset,
                borderRadius: bandRadius,
              }}
              className={cn(
                'pointer-events-none absolute z-10 flex items-center overflow-hidden',
                'bg-[#09090B] text-[#FAFAFA]',
                'dark:border dark:border-[#A855F7]/40 dark:bg-[#18181F] dark:text-[#FAFAFA] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_0_24px_rgba(168,85,247,0.16)]',
              )}
            >
              <div className="flex w-max items-center whitespace-nowrap will-change-transform animate-flowing-marquee">
                {Array.from({ length: 6 }).map((_, repeatIdx) => (
                  <div
                    key={repeatIdx}
                    className="flex items-center gap-6 px-4 sm:gap-8 sm:px-6"
                  >
                    {showIndex && (
                      <span className="font-mono text-xs tracking-wider text-white/55 dark:text-[#A855F7]">
                        {item.index}
                      </span>
                    )}
                    <span className="text-lg font-medium tracking-[-0.02em] sm:text-xl">
                      {item.title}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/65">
                      {item.meta}
                    </span>
                    {showArrow && (
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        size={16}
                        strokeWidth={1.75}
                        className="text-white/80 dark:text-[#A855F7]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </m.div>

            {/* Interactive Row Trigger */}
            <button
              ref={(el) => {
                rowRefs.current[item.id] = el;
              }}
              type="button"
              onClick={() => onSelect?.(item)}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') {
                  setHoveredId(item.id);
                }
              }}
              onPointerLeave={() => {
                setHoveredId((prev) => (prev === item.id ? null : prev));
              }}
              onFocus={() => setHoveredId(item.id)}
              onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
              className={cn(
                'relative z-0 flex min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 px-3 py-5 text-left transition-colors sm:min-h-[88px] sm:px-5',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-inset',
                align === 'center' && 'justify-center text-center',
              )}
            >
              <div
                className={cn(
                  'flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6',
                  align === 'center' && 'items-center justify-center',
                )}
              >
                <div className="flex min-w-0 items-baseline gap-3 sm:gap-5">
                  {showIndex && (
                    <span className="shrink-0 font-mono text-xs tracking-wider text-[var(--ink-secondary)]">
                      {item.index}
                    </span>
                  )}
                  <span className="truncate text-lg font-medium tracking-[-0.025em] text-[var(--ink-primary)] sm:text-2xl">
                    {item.title}
                  </span>
                </div>

                {item.category && (
                  <span className="text-xs text-[var(--ink-secondary)] sm:text-sm">
                    {item.category}
                  </span>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-secondary)] md:inline-block">
                  {item.meta}
                </span>
                {showArrow && (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-grid)] text-[var(--ink-primary)]">
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={15}
                      strokeWidth={1.75}
                    />
                  </span>
                )}
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}
