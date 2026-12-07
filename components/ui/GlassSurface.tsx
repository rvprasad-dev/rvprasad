'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassSurfaceProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly specularAccent?: boolean;
}

export function GlassSurface({
  children,
  className,
  specularAccent = true,
}: GlassSurfaceProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden border transition-colors duration-200',
        'bg-white/70 backdrop-blur-xl border-[#E4E4E7] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.8)]',
        'dark:bg-white/[0.04] dark:backdrop-blur-2xl dark:border-white/[0.1] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)]',
        className,
      )}
    >
      {/* Top-rim specular highlight & subtle edge refraction */}
      {specularAccent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#C6A87C]/55 to-transparent dark:via-[#E5D3B3]/50"
        />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#EFE6D5]/25 via-transparent to-transparent opacity-70 dark:from-white/[0.04] dark:opacity-100"
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
