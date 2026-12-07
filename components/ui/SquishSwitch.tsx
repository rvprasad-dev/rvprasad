'use client';

import { useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Moon02Icon, Sun02Icon } from '@hugeicons/core-free-icons';
import { useIsland } from '@/context/IslandContext';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';

interface SquishSwitchProps {
  readonly variant?: 'capsule' | 'standalone';
  readonly className?: string;
}

const THUMB_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 26,
  mass: 0.75,
};

export function SquishSwitch({
  variant = 'standalone',
  className,
}: SquishSwitchProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const { notify } = useIsland();
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);
  const [isPressed, setIsPressed] = useState(false);

  const isDark = mounted ? theme === 'dark' : false;
  const isCapsule = variant === 'capsule';

  const handleToggle = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    toggleTheme();
    if (nextTheme === 'dark') {
      notify('◐ Obsidian Mode active', 'purple');
    } else {
      notify('☀ Champagne Light active', 'champagne');
    }
  };

  return (
    <m.button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={handleToggle}
      onPointerDown={() => setIsPressed(true)}
      onPointerUp={() => setIsPressed(false)}
      onPointerCancel={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
      whileTap={reducedMotion ? undefined : { scaleX: 1.08, scaleY: 0.9 }}
      transition={reducedMotion ? { duration: 0 } : THUMB_SPRING}
      className={cn(
        'capsule-control capsule-hit-44 relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors',
        isCapsule
          ? 'liquid-capsule-surface h-9 w-[62px]'
          : 'min-h-[44px] w-[76px] border border-[var(--border-grid)] bg-[var(--well)] shadow-xs',
        className,
      )}
      style={
        isCapsule
          ? { borderRadius: 9999 }
          : undefined
      }
    >
      {isCapsule && (
        <span aria-hidden="true" className="liquid-capsule-specular" />
      )}

      {/* Track icons */}
      <span
        aria-hidden="true"
        className="relative z-10 flex w-full items-center justify-between px-1.5"
      >
        <span
          className={cn(
            'flex items-center justify-center transition-opacity duration-200',
            !isDark
              ? 'text-[#C6A87C] opacity-100'
              : 'text-[#E4E4E7] opacity-65',
          )}
        >
          <HugeiconsIcon icon={Sun02Icon} size={13} strokeWidth={1.8} />
        </span>
        <span
          className={cn(
            'flex items-center justify-center transition-opacity duration-200',
            isDark
              ? 'text-[#C49BFF] opacity-100'
              : 'text-[#09090B] opacity-50',
          )}
        >
          <HugeiconsIcon icon={Moon02Icon} size={13} strokeWidth={1.8} />
        </span>
      </span>

      {/* Spring-squish active thumb */}
      <m.span
        aria-hidden="true"
        layout={!reducedMotion}
        initial={false}
        animate={
          reducedMotion
            ? { x: isDark ? (isCapsule ? 26 : 32) : 0 }
            : {
                x: isDark ? (isCapsule ? 26 : 32) : 0,
                scaleX: isPressed ? 1.18 : 1,
                scaleY: isPressed ? 0.86 : 1,
              }
        }
        transition={reducedMotion ? { duration: 0 } : THUMB_SPRING}
        className={cn(
          'pointer-events-none absolute left-1 z-20 flex items-center justify-center rounded-full',
          isCapsule ? 'h-7 w-7' : 'h-8 w-8',
          isDark
            ? 'border border-[#9D68E8]/55 bg-[#202028] text-[#ECECEF] shadow-[0_0_12px_rgba(157,104,232,0.32),inset_0_1px_0_rgba(255,255,255,0.2)]'
            : 'border border-[#C6A87C]/55 bg-white text-[#09090B] shadow-[0_2px_8px_rgba(198,168,124,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]',
        )}
      >
        <HugeiconsIcon
          icon={isDark ? Moon02Icon : Sun02Icon}
          size={isCapsule ? 13 : 14}
          strokeWidth={1.9}
          className={isDark ? 'text-[#C49BFF]' : 'text-[#C6A87C]'}
        />
      </m.span>
    </m.button>
  );
}
