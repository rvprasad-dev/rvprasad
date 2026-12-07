'use client';

import {
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

interface BaseSpecularProps {
  readonly children: ReactNode;
  readonly variant?: 'primary' | 'secondary';
  readonly className?: string;
}

type ButtonVariantProps = BaseSpecularProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    readonly href?: undefined;
  };

type AnchorVariantProps = BaseSpecularProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    readonly href: string;
  };

type SpecularButtonProps = ButtonVariantProps | AnchorVariantProps;

export function SpecularButton({
  children,
  variant = 'primary',
  className,
  ...rest
}: SpecularButtonProps) {
  const elementRef = useRef<HTMLElement | null>(null);
  const [coords, setCoords] = useState({ x: '50%', y: '18%', active: false });

  const updatePointer = (event: PointerEvent<HTMLElement>) => {
    const el = elementRef.current;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
    setCoords({ x: `${x.toFixed(1)}%`, y: `${y.toFixed(1)}%`, active: true });
  };

  const resetPointer = () => {
    setCoords((prev) => ({ ...prev, active: false }));
  };

  const sharedClasses = cn(
    'group relative inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-lg px-5 py-2.5 text-sm font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.98]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]',
    variant === 'primary'
      ? [
          'border border-[#09090B] bg-[#09090B] text-[#FAFAFA] hover:border-[#C6A87C]/70 hover:bg-[#18181B] shadow-[inset_0_1px_0_0_rgba(239,230,213,0.22)]',
          'dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#FAFAFA] dark:backdrop-blur-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16)] dark:hover:border-[#A855F7]/65 dark:hover:bg-[#A855F7]/15 dark:hover:shadow-[inset_0_1px_0_0_rgba(229,211,179,0.25),0_0_24px_rgba(168,85,247,0.22)]',
        ]
      : [
          'border border-[#E4E4E7] bg-white/70 text-[#09090B] backdrop-blur-xl hover:border-[#C6A87C] hover:bg-[#EFE6D5]/45 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85)]',
          'dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-[#FAFAFA] dark:backdrop-blur-2xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14)] dark:hover:border-[#E5D3B3]/45 dark:hover:bg-white/[0.08]',
        ],
    className,
  );

  const cssVars = {
    '--mx': coords.x,
    '--my': coords.y,
  } as CSSProperties;

  const specularOverlay = (
    <>
      {/* Pointer-reactive rim specular glow */}
      <span
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(120px 64px at var(--mx) var(--my), rgba(198, 168, 124, 0.34) 0%, rgba(168, 85, 247, 0.24) 45%, transparent 75%)',
          opacity: coords.active ? 1 : 0.28,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
      />
      {/* Top hairline refraction */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-[#EFE6D5]/70 to-transparent dark:via-[#E5D3B3]/60"
      />
    </>
  );

  if ('href' in rest && typeof rest.href === 'string') {
    const { href, onPointerMove, onPointerLeave, ...anchorProps } = rest;
    return (
      <a
        ref={(node) => {
          elementRef.current = node;
        }}
        href={href}
        style={cssVars}
        onPointerMove={(e) => {
          updatePointer(e);
          onPointerMove?.(e);
        }}
        onPointerLeave={(e) => {
          resetPointer();
          onPointerLeave?.(e);
        }}
        className={sharedClasses}
        {...anchorProps}
      >
        {specularOverlay}
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
      </a>
    );
  }

  const { type = 'button', onPointerMove, onPointerLeave, ...buttonProps } =
    rest as ButtonVariantProps;

  return (
    <button
      ref={(node) => {
        elementRef.current = node;
      }}
      type={type}
      style={cssVars}
      onPointerMove={(e) => {
        updatePointer(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        resetPointer();
        onPointerLeave?.(e);
      }}
      className={sharedClasses}
      {...buttonProps}
    >
      {specularOverlay}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}
