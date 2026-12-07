'use client';

import { HugeiconsIcon } from '@hugeicons/react';
import { Tick02Icon } from '@hugeicons/core-free-icons';
import { cn } from '@/lib/utils';

export type TelemetryStatus = 'running' | 'done' | 'idle';

interface StatusMarkProps {
  readonly status: TelemetryStatus;
  readonly label?: string;
  readonly className?: string;
}

export function StatusMark({ status, label, className }: StatusMarkProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-mono text-xs tracking-tight text-[var(--ink-secondary)]',
        className,
      )}
    >
      {status === 'running' && (
        <span className="relative flex h-2.5 w-2.5 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C6A87C]/60 dark:bg-[#C94A6D]/45" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#C6A87C] dark:bg-[#C94A6D]" />
        </span>
      )}

      {status === 'done' && (
        <span
          aria-hidden="true"
          className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-[#C6A87C]/45 bg-[#EFE6D5]/60 text-[#09090B] dark:border-[#E5D3B3]/35 dark:bg-[#A855F7]/15 dark:text-[#E5D3B3]"
        >
          <HugeiconsIcon icon={Tick02Icon} size={11} strokeWidth={2.2} />
        </span>
      )}

      {status === 'idle' && (
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 shrink-0 rounded-full border border-[var(--ink-secondary)]"
        />
      )}

      {label && <span>{label}</span>}
    </span>
  );
}
