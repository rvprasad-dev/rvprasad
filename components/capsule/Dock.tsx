'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { m } from 'motion/react';
import { siteConfig, type RouteConfig, type RouteId } from '@/config/site';
import { RouteIcon } from './Emblem';

const SPRING_TRANSITION = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.85,
};

interface DockProps {
  readonly id: string;
  readonly activeSection: RouteId;
  readonly pathname: string;
  readonly reducedMotion: boolean;
  readonly onSelectRoute: (route: RouteConfig) => void;
  readonly onClose: () => void;
}

export function Dock({
  id,
  activeSection,
  pathname,
  reducedMotion,
  onSelectRoute,
  onClose,
}: DockProps) {
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const [overrideTarget, setOverrideTarget] = useState<{
    readonly from: RouteId;
    readonly to: RouteId;
  } | null>(null);
  const [squashKey, setSquashKey] = useState<number>(0);

  const selectedId =
    overrideTarget && overrideTarget.from === activeSection
      ? overrideTarget.to
      : activeSection;

  useEffect(() => {
    const activeIndex = siteConfig.routes.findIndex(
      (route) => route.id === activeSection,
    );
    const target = itemRefs.current[activeIndex >= 0 ? activeIndex : 0];
    target?.focus();
  }, [activeSection]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const count = siteConfig.routes.length;
    const currentIdx = itemRefs.current.findIndex(
      (node) => node === document.activeElement,
    );

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = (currentIdx + 1) % count;
      itemRefs.current[next]?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = (currentIdx - 1 + count) % count;
      itemRefs.current[prev]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      itemRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      itemRefs.current[count - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <div
      id={id}
      role="list"
      onKeyDown={handleKeyDown}
      className="relative z-10 flex h-full w-full items-center gap-1 px-1"
    >
      {siteConfig.routes.map((route, index) => {
        const isActive = route.id === selectedId;
        const isCurrentSection = route.id === activeSection;

        return (
          <m.div
            key={route.id}
            role="listitem"
            layout={!reducedMotion}
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, x: -10, scale: 0.86 }
            }
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -6, scale: 0.9 }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    ...SPRING_TRANSITION,
                    delay: index * 0.035,
                  }
            }
            className={
              isActive
                ? 'relative flex h-9 min-w-0 flex-1 items-center'
                : 'relative flex h-9 w-9 shrink-0 items-center justify-center'
            }
          >
            {/* Liquid transparent frosted-glass bubble */}
            {isActive && (
              <m.span
                layoutId="capsule-dock-indicator"
                transition={reducedMotion ? { duration: 0 } : SPRING_TRANSITION}
                style={{ borderRadius: 9999 }}
                className="pointer-events-none absolute inset-0"
              >
                <m.span
                  key={squashKey}
                  initial={false}
                  animate={
                    reducedMotion
                      ? { scaleX: 1, scaleY: 1 }
                      : { scaleX: [1, 1.15, 1], scaleY: [1, 0.88, 1] }
                  }
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    borderRadius: 9999,
                    backgroundColor: 'var(--glass-indicator-bg)',
                    border: '0.5px solid var(--glass-indicator-border)',
                    boxShadow: 'var(--glass-indicator-shadow)',
                    backdropFilter: 'blur(12px) saturate(160%)',
                    WebkitBackdropFilter: 'blur(12px) saturate(160%)',
                  }}
                  className="relative block h-full w-full overflow-hidden"
                >
                  {/* Subtle top specular refraction inside the liquid bubble */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent dark:via-[#E5D3B3]/60"
                  />
                </m.span>
              </m.span>
            )}

            <Link
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              href={route.href}
              aria-current={isCurrentSection ? 'page' : undefined}
              aria-label={route.label}
              onPointerEnter={() => {
                if (!reducedMotion && route.id !== selectedId) {
                  setOverrideTarget({ from: activeSection, to: route.id });
                  setSquashKey((k) => k + 1);
                }
              }}
              onClick={(event) => {
                if (pathname === '/') {
                  event.preventDefault();
                }
                if (route.id !== selectedId) {
                  setOverrideTarget({ from: activeSection, to: route.id });
                  setSquashKey((k) => k + 1);
                }
                onSelectRoute(route);
              }}
              className={[
                'capsule-control capsule-hit-44 relative z-10 flex h-9 w-full items-center justify-center rounded-full transition-colors duration-200',
                isActive ? 'gap-1.5 px-3' : 'w-9',
              ].join(' ')}
              style={{
                color: 'var(--glass-fg)',
                backgroundColor: isActive
                  ? 'transparent'
                  : 'var(--glass-circle-bg)',
              }}
            >
              <span className="flex shrink-0 items-center justify-center">
                <RouteIcon name={route.icon} />
              </span>
              {isActive && (
                <m.span
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0 : 0.16 }}
                  className="truncate text-[13px] font-medium leading-none tracking-[-0.01em]"
                >
                  {route.label}
                </m.span>
              )}
            </Link>
          </m.div>
        );
      })}
    </div>
  );
}
