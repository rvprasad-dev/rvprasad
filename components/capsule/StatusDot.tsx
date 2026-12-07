'use client';

import type { AvailabilityState } from '@/config/site';

interface StatusDotProps {
  readonly state: AvailabilityState;
}

export function StatusDot({ state }: StatusDotProps) {
  if (state === 'available') {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-current"
      />
    );
  }

  if (state === 'limited') {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full border border-current"
        style={{
          backgroundImage:
            'linear-gradient(90deg, currentColor 50%, transparent 50%)',
        }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-block h-1.5 w-1.5 shrink-0 rounded-full border-[1.25px] border-current bg-transparent"
    />
  );
}
