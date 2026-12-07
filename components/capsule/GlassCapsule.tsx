'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  AnimatePresence,
  LazyMotion,
  domMax,
  m,
  useReducedMotion,
} from 'motion/react';
import {
  getRouteBySectionId,
  siteConfig,
  type RouteConfig,
  type RouteId,
} from '@/config/site';
import { useIsland } from '@/context/IslandContext';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useCapsuleState, type CapsuleMode } from '@/hooks/useCapsuleState';
import { useCurrentService } from '@/hooks/useCurrentService';
import { useNavTone } from '@/hooks/useNavTone';
import { usePointerLight } from '@/hooks/usePointerLight';
import { useScrollState } from '@/hooks/useScrollState';
import { trackEvent } from '@/lib/analytics';
import { ContextIsland } from './ContextIsland';
import { CtaLabel } from './CtaLabel';
import { Dock } from './Dock';
import { Emblem } from './Emblem';
import { GlassFilter, useGlassTier } from './GlassFilter';
import { SquishSwitch } from '@/components/ui/SquishSwitch';

const MORPH_SPRING = {
  type: 'spring' as const,
  stiffness: 400,
  damping: 32,
  mass: 0.85,
};

const PRESS_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 26,
  mass: 0.8,
};

function getDimensions(
  mode: CapsuleMode,
  activeSection: RouteId,
  hasNotification: boolean,
): { width: number; height: number } {
  if (hasNotification) {
    return { width: 276, height: 40 };
  }
  switch (mode) {
    case 'minimised':
      return { width: 36, height: 36 };
    case 'dock':
      return { width: 304, height: 44 };
    case 'tray':
      return {
        width: activeSection === 'services' ? 396 : 356,
        height: 46,
      };
    case 'idle':
    default:
      return { width: 216, height: 40 };
  }
}

export function GlassCapsule() {
  const pathname = usePathname() || '/';
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);

  const [state, dispatch] = useCapsuleState();
  const { notification } = useIsland();
  const { activeSection, scrollProgress } = useActiveSection(pathname);
  const currentRoute = getRouteBySectionId(activeSection);

  const [announcement, setAnnouncement] = useState<string>('');
  const [isGlowing, setIsGlowing] = useState(false);
  const [glowKey, setGlowKey] = useState(0);

  const navRef = useRef<HTMLElement | null>(null);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const emblemRef = useRef<HTMLButtonElement | null>(null);
  const ctaRef = useRef<HTMLButtonElement | null>(null);
  const focusInsideRef = useRef<boolean>(false);
  const prevPathnameRef = useRef<string>(pathname);
  const prevSectionRef = useRef<RouteId | null>(null);
  const glowTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const restoreFocusRef = useRef<'emblem' | 'cta' | null>(null);

  const dockId = useId();
  const trayId = useId();

  const tone = useNavTone(pathname);
  const glassTier = useGlassTier();
  const currentService = useCurrentService(pathname);
  const isPressed = usePointerLight(surfaceRef, { reducedMotion });

  const hasNotification = notification !== null;
  const isExpanded =
    !hasNotification && (state.mode === 'dock' || state.mode === 'tray');

  const announce = useCallback((message: string) => {
    setAnnouncement('');
    window.requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  // Trigger 1-second luminous glow pulse on active section transitions
  useEffect(() => {
    if (prevSectionRef.current === null) {
      prevSectionRef.current = activeSection;
      return;
    }
    if (prevSectionRef.current === activeSection) {
      return;
    }
    prevSectionRef.current = activeSection;

    if (glowTimerRef.current !== null) {
      window.clearTimeout(glowTimerRef.current);
    }

    const rafId = window.requestAnimationFrame(() => {
      setIsGlowing(true);
      setGlowKey((k) => k + 1);
      glowTimerRef.current = window.setTimeout(() => {
        setIsGlowing(false);
        glowTimerRef.current = null;
      }, 1000);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [activeSection]);

  useEffect(() => {
    return () => {
      if (glowTimerRef.current !== null) {
        window.clearTimeout(glowTimerRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const closeFromExpanded = useCallback(
    (shouldReturnFocus: boolean) => {
      if (shouldReturnFocus) {
        restoreFocusRef.current = state.lastTrigger;
      }
      const scrolledDown =
        typeof window !== 'undefined' &&
        window.scrollY > siteConfig.scroll.minimiseAfterPx;
      dispatch({ type: 'CLOSE_AFTER_NAV', scrolledDown });
      announce(siteConfig.copy.announcements.closed);
    },
    [announce, dispatch, state.lastTrigger],
  );

  // Restore focus to trigger button after collapsing back to idle
  useEffect(() => {
    if (state.mode !== 'idle' || !restoreFocusRef.current) {
      return;
    }
    const target = restoreFocusRef.current;
    restoreFocusRef.current = null;
    const rafId = window.requestAnimationFrame(() => {
      if (target === 'emblem') {
        emblemRef.current?.focus();
      } else if (target === 'cta') {
        ctaRef.current?.focus();
      }
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [state.mode]);

  // Close expanded panels on route change
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      dispatch({ type: 'ROUTE_CHANGE' });
    }
  }, [pathname, dispatch]);

  // Outside tap and Escape close expanded states
  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && navRef.current?.contains(target)) {
        return;
      }
      closeFromExpanded(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeFromExpanded(true);
      }
    };

    document.addEventListener('pointerdown', handlePointerDownOutside, true);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDownOutside, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded, closeFromExpanded]);

  // Minimise to small circle on scroll down, restore on home screen top
  useScrollState({
    enabled: true,
    pathname,
    onScrollStart: () => {
      if (state.mode === 'dock' || state.mode === 'tray') {
        closeFromExpanded(false);
      }
    },
    onMinimise: () => {
      if (!focusInsideRef.current && state.mode === 'idle') {
        dispatch({ type: 'MINIMISE' });
      }
    },
    onRestore: () => {
      if (state.mode === 'minimised') {
        dispatch({ type: 'RESTORE' });
      }
    },
    onNearBottom: () => {
      dispatch({ type: 'NUDGE_END_OF_PAGE' });
    },
  });

  const scrollToSection = useCallback(
    (sectionId: RouteId) => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [reducedMotion],
  );

  const handleOpenDock = () => {
    const previousMode = state.mode;
    dispatch({ type: 'OPEN_DOCK' });
    if (previousMode !== 'dock') {
      trackEvent('dock_open', { from: previousMode, pathname });
      announce(siteConfig.copy.announcements.dockOpened);
    } else {
      announce(siteConfig.copy.announcements.closed);
    }
  };

  const handleOpenTray = () => {
    const previousMode = state.mode;
    dispatch({ type: 'OPEN_TRAY' });
    if (previousMode !== 'tray') {
      trackEvent('tray_open', {
        pathname,
        service: currentService ?? undefined,
      });
      announce(siteConfig.copy.announcements.trayOpened);
    } else {
      announce(siteConfig.copy.announcements.closed);
    }
  };

  const handleSelectRoute = (route: RouteConfig) => {
    trackEvent('nav_select', { href: route.href, label: route.label });
    if (pathname === '/') {
      scrollToSection(route.sectionId);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        dispatch({
          type: 'CLOSE_AFTER_NAV',
          scrolledDown: route.sectionId !== 'hero',
        });
        closeTimerRef.current = null;
      }, reducedMotion ? 0 : 260);
    }
  };

  const handleNavigateFromContext = (sectionId: RouteId) => {
    if (pathname === '/') {
      scrollToSection(sectionId);
    } else {
      window.location.href = `/#${sectionId}`;
    }
    dispatch({
      type: 'CLOSE_AFTER_NAV',
      scrolledDown: sectionId !== 'hero',
    });
  };

  const dimensions = getDimensions(state.mode, activeSection, hasNotification);
  const morphTransition = reducedMotion ? { duration: 0 } : MORPH_SPRING;
  const activeViewKey = hasNotification
    ? `notification-${notification.id}`
    : state.mode;

  return (
    <LazyMotion features={domMax} strict>
      <div
        className="liquid-capsule-root"
        data-tone={tone}
        data-glass-tier={glassTier}
      >
        <GlassFilter
          enabled={glassTier === 'refraction'}
          isPressed={isPressed}
          reducedMotion={reducedMotion}
        />

        <nav
          ref={navRef}
          aria-label={siteConfig.copy.navAriaLabel}
          onFocusCapture={() => {
            focusInsideRef.current = true;
            if (state.mode === 'minimised') {
              dispatch({ type: 'RESTORE' });
            }
          }}
          onBlurCapture={(event) => {
            const nextFocus = event.relatedTarget as Node | null;
            if (!nextFocus || !navRef.current?.contains(nextFocus)) {
              focusInsideRef.current = false;
            }
          }}
          style={{ top: 'var(--capsule-top-offset)' }}
          className="fixed left-1/2 z-50 flex w-fit -translate-x-1/2 select-none items-center gap-2"
        >
          {/* Press-lens scale wrapper */}
          <m.div
            animate={{ scale: isPressed && !reducedMotion ? 0.96 : 1 }}
            transition={reducedMotion ? { duration: 0 } : PRESS_SPRING}
          >
            {/* Single Liquid Glass Dynamic Island container */}
            <m.div
              ref={surfaceRef}
              initial={false}
              animate={{
                width: dimensions.width,
                height: dimensions.height,
              }}
              transition={morphTransition}
              data-pressed={isPressed ? 'true' : 'false'}
              data-state={hasNotification ? 'notification' : state.mode}
              style={{
                borderRadius: 9999,
                maxWidth: '92vw',
              }}
              className="liquid-capsule-surface flex items-center justify-center overflow-hidden"
            >
              {/* Layer 3: Pointer/touch specular highlight */}
              <span aria-hidden="true" className="liquid-capsule-specular" />

              <AnimatePresence initial={false}>
                {hasNotification && notification && (
                  <m.div
                    key={activeViewKey}
                    role="status"
                    initial={
                      reducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, scale: 0.96 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.14 }}
                    className="absolute inset-0 z-10 flex items-center justify-center gap-2 px-3.5"
                    style={{ color: 'var(--glass-fg)' }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 shrink-0 rounded-full animate-pulse"
                      style={{
                        backgroundColor:
                          notification.tone === 'champagne'
                            ? '#C6A87C'
                            : notification.tone === 'cherry'
                              ? '#C94A6D'
                              : '#9D68E8',
                        boxShadow:
                          notification.tone === 'champagne'
                            ? '0 0 8px rgba(198,168,124,0.65)'
                            : notification.tone === 'cherry'
                              ? '0 0 8px rgba(201,74,109,0.65)'
                              : '0 0 8px rgba(157,104,232,0.65)',
                      }}
                    />
                    <span className="truncate text-[12.5px] font-medium tracking-[-0.01em]">
                      {notification.text}
                    </span>
                  </m.div>
                )}

                {!hasNotification && state.mode === 'minimised' && (
                  <m.div
                    key="minimised"
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.12 }}
                    className="absolute inset-0 z-10 flex items-center justify-center"
                  >
                    <Emblem
                      ref={emblemRef}
                      icon={currentRoute.icon}
                      isDockOpen={false}
                      isMinimised
                      scrollProgress={scrollProgress}
                      isGlowing={isGlowing}
                      glowKey={glowKey}
                      tone={tone}
                      dockId={dockId}
                      label={siteConfig.copy.openDockLabel}
                      reducedMotion={reducedMotion}
                      onClick={handleOpenDock}
                    />
                  </m.div>
                )}

                {!hasNotification && state.mode === 'idle' && (
                  <m.div
                    key="idle"
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.12 }}
                    className="absolute inset-0 z-10 flex items-center gap-1.5 px-1"
                  >
                    <Emblem
                      ref={emblemRef}
                      icon={currentRoute.icon}
                      isDockOpen={false}
                      isMinimised={false}
                      scrollProgress={scrollProgress}
                      isGlowing={isGlowing}
                      glowKey={glowKey}
                      tone={tone}
                      dockId={dockId}
                      label={siteConfig.copy.openDockLabel}
                      reducedMotion={reducedMotion}
                      onClick={handleOpenDock}
                    />
                    <CtaLabel
                      ref={ctaRef}
                      pathname={pathname}
                      activeSection={activeSection}
                      ctaText={currentRoute.cta}
                      nudgeActive={state.nudgeActive}
                      isTrayOpen={false}
                      trayId={trayId}
                      reducedMotion={reducedMotion}
                      onClick={handleOpenTray}
                    />
                  </m.div>
                )}

                {!hasNotification && state.mode === 'dock' && (
                  <m.div
                    key="dock"
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.12 }}
                    className="absolute inset-0 z-10 flex items-center"
                  >
                    <Dock
                      id={dockId}
                      activeSection={activeSection}
                      pathname={pathname}
                      reducedMotion={reducedMotion}
                      onSelectRoute={handleSelectRoute}
                      onClose={() => closeFromExpanded(true)}
                    />
                  </m.div>
                )}

                {!hasNotification && state.mode === 'tray' && (
                  <m.div
                    key={`tray-${activeSection}`}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.12 }}
                    className="absolute inset-0 z-10 flex items-center"
                  >
                    <ContextIsland
                      id={trayId}
                      activeSection={activeSection}
                      pathname={pathname}
                      currentService={currentService}
                      reducedMotion={reducedMotion}
                      onAnnounce={announce}
                      onClose={() => closeFromExpanded(true)}
                      onNavigateSection={handleNavigateFromContext}
                    />
                  </m.div>
                )}
              </AnimatePresence>
            </m.div>
          </m.div>

          <div
            className={
              isExpanded ? 'hidden min-[520px]:inline-flex' : 'inline-flex'
            }
          >
            <SquishSwitch variant="capsule" />
          </div>
        </nav>

        {/* Polite live region for meaningful state changes only */}
        <span
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {announcement}
        </span>
      </div>
    </LazyMotion>
  );
}
