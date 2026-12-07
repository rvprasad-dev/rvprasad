'use client';

import { cn } from '@/lib/utils';

interface LatticeLoaderProps {
  readonly className?: string;
  readonly size?: 'sm' | 'md';
  readonly label?: string;
}

const LATTICE_DELAYS = [
  0, 120, 240,
  120, 240, 360,
  240, 360, 480,
];

export function LatticeLoader({
  className,
  size = 'md',
  label = 'Loading stage asset',
}: LatticeLoaderProps) {
  const cellSize = size === 'sm' ? 'h-1 w-1' : 'h-1.5 w-1.5';
  const gapSize = size === 'sm' ? 'gap-1' : 'gap-1.5';

  return (
    <span
      role="status"
      aria-label={label}
      className={cn('inline-grid grid-cols-3', gapSize, className)}
    >
      {LATTICE_DELAYS.map((delay, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{ animationDelay: `${delay}ms` }}
          className={cn(
            cellSize,
            'animate-pulse rounded-[1px] bg-[#C6A87C]/75 dark:bg-[#A855F7]/75',
          )}
        />
      ))}
    </span>
  );
}
