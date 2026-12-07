'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useTheme } from '@/context/ThemeContext';
import {
  AVATAR_FPS,
  TOTAL_FRAMES,
  getFrameSrc,
  type AvatarTheme,
  type AvatarVariant,
} from '@/lib/avatarFrames';
import { cn } from '@/lib/utils';
import { LatticeLoader } from './LatticeLoader';

interface AvatarStageProps {
  readonly id: string;
  readonly variant: AvatarVariant;
  readonly tag?: string;
  readonly aspectClass?: string;
  readonly subtitle?: string;
  readonly className?: string;
}

const MIN_LOADER_MS = 2000;
const FRAME_DURATION_MS = 1000 / AVATAR_FPS;
const IDLE_STEP_MS = 1000 / 6; // ~6fps gentle micro-frame loop
const IDLE_PING_PONG = [62, 62, 62, 61, 60, 59, 58, 57, 58, 59, 60, 61] as const;

export function AvatarStage({
  id,
  variant,
  tag,
  aspectClass = 'aspect-[4/5]',
  className,
}: AvatarStageProps) {
  const { theme, mounted } = useTheme();
  const activeTheme: AvatarTheme = mounted ? theme : 'light';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const themeRef = useRef<AvatarTheme>(activeTheme);
  const currentFrameRef = useRef<number>(0);
  const hasPlayedRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);

  const framesRef = useRef<Record<AvatarTheme, Array<HTMLImageElement | null>>>({
    light: Array.from({ length: TOTAL_FRAMES }, () => null),
    dark: Array.from({ length: TOTAL_FRAMES }, () => null),
  });
  const loadingStateRef = useRef<Record<AvatarTheme, 'idle' | 'loading' | 'ready'>>({
    light: 'idle',
    dark: 'idle',
  });
  const preloadPromiseRef = useRef<Record<AvatarTheme, Promise<void> | null>>({
    light: null,
    dark: null,
  });

  const [framesBuffered, setFramesBuffered] = useState<boolean>(false);
  const [minDelayElapsed, setMinDelayElapsed] = useState<boolean>(false);
  const [inViewport, setInViewport] = useState<boolean>(variant === 'hero');
  const [shouldPreload, setShouldPreload] = useState<boolean>(variant === 'hero');
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const isReady = framesBuffered && minDelayElapsed;

  useEffect(() => {
    themeRef.current = activeTheme;
  }, [activeTheme]);

  // Deliberate 2s minimum loader reveal: starts on mount for Hero, or on viewport entry for About
  useEffect(() => {
    if (!mounted || !inViewport || minDelayElapsed) {
      return;
    }

    const timer = window.setTimeout(() => {
      setMinDelayElapsed(true);
    }, MIN_LOADER_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [mounted, inViewport, minDelayElapsed]);

  // Draw a specific frame index using top-weighted portrait cover alignment
  const drawFrame = useCallback((frameIdx: number, targetTheme?: AvatarTheme) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return false;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return false;
    }

    const t = targetTheme ?? themeRef.current;
    const pool = framesRef.current[t];
    let img = pool[frameIdx] ?? null;

    if (!img) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        if (frameIdx - offset >= 0 && pool[frameIdx - offset]) {
          img = pool[frameIdx - offset];
          break;
        }
        if (frameIdx + offset < TOTAL_FRAMES && pool[frameIdx + offset]) {
          img = pool[frameIdx + offset];
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) {
      return false;
    }

    const cw = canvas.width;
    const ch = canvas.height;
    if (cw <= 0 || ch <= 0) {
      return false;
    }

    const imgW = img.naturalWidth || 720;
    const imgH = img.naturalHeight || 1280;
    const scale = Math.max(cw / imgW, ch / imgH);
    const drawWidth = imgW * scale;
    const drawHeight = imgH * scale;
    const offsetX = (cw - drawWidth) / 2;
    const offsetY = (ch - drawHeight) * 0.18;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    return true;
  }, []);

  // Size canvas backing store with capped DPR (<= 2)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || typeof window === 'undefined') {
      return;
    }

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const nextWidth = Math.round(rect.width * dpr);
      const nextHeight = Math.round(rect.height * dpr);

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        drawFrame(currentFrameRef.current);
      }
    };

    syncCanvasSize();

    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(container);
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [drawFrame]);

  // Track prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        isPlayingRef.current = false;
        hasPlayedRef.current = true;
        currentFrameRef.current = TOTAL_FRAMES - 1;
        drawFrame(TOTAL_FRAMES - 1);
      }
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [drawFrame]);

  // Load all frames (or only final frame under prefers-reduced-motion) for a theme
  const preloadTheme = useCallback(
    (targetTheme: AvatarTheme, isReduced: boolean): Promise<void> => {
      if (loadingStateRef.current[targetTheme] === 'ready') {
        return Promise.resolve();
      }
      if (preloadPromiseRef.current[targetTheme]) {
        return preloadPromiseRef.current[targetTheme]!;
      }

      loadingStateRef.current[targetTheme] = 'loading';

      const loadSingle = (idxZeroBased: number): Promise<void> =>
        new Promise((resolve) => {
          if (framesRef.current[targetTheme][idxZeroBased]) {
            resolve();
            return;
          }
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => {
            const finish = () => {
              framesRef.current[targetTheme][idxZeroBased] = img;
              resolve();
            };
            if (typeof img.decode === 'function') {
              img.decode().then(finish, finish);
            } else {
              finish();
            }
          };
          img.onerror = () => {
            resolve();
          };
          img.src = getFrameSrc(variant, targetTheme, idxZeroBased + 1);
        });

      const promise = (
        isReduced
          ? loadSingle(TOTAL_FRAMES - 1)
          : Promise.all(
              Array.from({ length: TOTAL_FRAMES }, (_, idx) => loadSingle(idx)),
            ).then(() => undefined)
      ).then(() => {
        loadingStateRef.current[targetTheme] = 'ready';
      });

      preloadPromiseRef.current[targetTheme] = promise;
      return promise;
    },
    [variant],
  );

  // About variant: strictly lazy-load via IntersectionObserver (rootMargin: 300px) & trigger playback on viewport entry
  useEffect(() => {
    if (variant !== 'about' || typeof window === 'undefined') {
      return;
    }
    const el = containerRef.current;
    if (!el) {
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldPreload(true);
          preloadObserver.disconnect();
        }
      },
      { root: null, rootMargin: '300px 0px', threshold: 0 },
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInViewport(true);
          playObserver.disconnect();
        }
      },
      { root: null, rootMargin: '0px', threshold: 0.18 },
    );

    preloadObserver.observe(el);
    playObserver.observe(el);

    return () => {
      preloadObserver.disconnect();
      playObserver.disconnect();
    };
  }, [variant]);

  // Preload active theme when allowed, then silently preload alternate theme on idle
  useEffect(() => {
    if (!mounted || !shouldPreload) {
      return;
    }

    let cancelled = false;
    let idleId: number | null = null;
    let timeoutId: number | null = null;

    const alternateTheme: AvatarTheme =
      activeTheme === 'dark' ? 'light' : 'dark';

    const scheduleAlternatePreload = () => {
      if (cancelled || loadingStateRef.current[alternateTheme] !== 'idle') {
        return;
      }
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(
          () => {
            if (!cancelled) {
              preloadTheme(alternateTheme, reducedMotion);
            }
          },
          { timeout: 1500 },
        );
      } else {
        timeoutId = window.setTimeout(() => {
          if (!cancelled) {
            preloadTheme(alternateTheme, reducedMotion);
          }
        }, 350);
      }
    };

    preloadTheme(activeTheme, reducedMotion).then(() => {
      if (cancelled) {
        return;
      }
      if (reducedMotion) {
        currentFrameRef.current = TOTAL_FRAMES - 1;
        hasPlayedRef.current = true;
      }
      drawFrame(currentFrameRef.current, activeTheme);
      setFramesBuffered(true);
      scheduleAlternatePreload();
    });

    return () => {
      cancelled = true;
      const win = window as Window & {
        cancelIdleCallback?: (id: number) => void;
      };
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [activeTheme, mounted, shouldPreload, reducedMotion, preloadTheme, drawFrame]);

  // Instant theme swap at current frame index without flicker
  useEffect(() => {
    if (!mounted || !isReady) {
      return;
    }

    let cancelled = false;
    if (loadingStateRef.current[activeTheme] === 'ready') {
      drawFrame(currentFrameRef.current, activeTheme);
    } else if (shouldPreload) {
      preloadTheme(activeTheme, reducedMotion).then(() => {
        if (!cancelled) {
          drawFrame(currentFrameRef.current, activeTheme);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [activeTheme, mounted, isReady, shouldPreload, reducedMotion, preloadTheme, drawFrame]);

  // Play 63-frame entrance at 16fps, then transition into continuous living idle ping-pong (~6fps)
  useEffect(() => {
    if (!isReady || !inViewport) {
      return;
    }

    if (reducedMotion) {
      currentFrameRef.current = TOTAL_FRAMES - 1;
      hasPlayedRef.current = true;
      drawFrame(TOTAL_FRAMES - 1);
      return;
    }

    if (isPlayingRef.current) {
      return;
    }

    isPlayingRef.current = true;
    let phase: 'intro' | 'idle' = hasPlayedRef.current ? 'idle' : 'intro';
    let phaseStart = performance.now();

    if (phase === 'intro') {
      currentFrameRef.current = 0;
      drawFrame(0);
    }

    const tick = (now: number) => {
      if (phase === 'intro') {
        const elapsed = now - phaseStart;
        const nextFrame = Math.min(
          TOTAL_FRAMES - 1,
          Math.floor(elapsed / FRAME_DURATION_MS),
        );

        if (nextFrame !== currentFrameRef.current) {
          currentFrameRef.current = nextFrame;
          drawFrame(nextFrame);
        }

        if (nextFrame >= TOTAL_FRAMES - 1) {
          hasPlayedRef.current = true;
          phase = 'idle';
          phaseStart = now;
        }
      } else {
        const elapsed = now - phaseStart;
        const seqIndex =
          Math.floor(elapsed / IDLE_STEP_MS) % IDLE_PING_PONG.length;
        const nextIdleFrame = IDLE_PING_PONG[seqIndex];

        if (nextIdleFrame !== currentFrameRef.current) {
          currentFrameRef.current = nextIdleFrame;
          drawFrame(nextIdleFrame);
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      isPlayingRef.current = false;
    };
  }, [isReady, inViewport, reducedMotion, drawFrame]);

  // Subtle desktop cursor-reactive micro-movement (±5px X/Y, ±1deg tilt)
  useEffect(() => {
    const el = parallaxRef.current;
    if (!el || !isReady || reducedMotion || typeof window === 'undefined') {
      return;
    }

    const mqFine = window.matchMedia('(pointer: fine)');
    if (!mqFine.matches) {
      return;
    }

    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    const rotTo = gsap.quickTo(el, 'rotation', {
      duration: 0.7,
      ease: 'power3.out',
    });

    const handleMouseMove = (event: MouseEvent) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;
      xTo(nx * 5);
      yTo(ny * 5);
      rotTo(nx * 1);
    };

    const handleMouseLeave = () => {
      xTo(0);
      yTo(0);
      rotTo(0);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      gsap.set(el, { x: 0, y: 0, rotation: 0 });
    };
  }, [isReady, reducedMotion]);

  const isHero = variant === 'hero';
  const heroMaskStyle = isHero
    ? {
        WebkitMaskImage:
          'linear-gradient(to bottom, black 82%, transparent 100%)',
        maskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
      }
    : undefined;

  return (
    <div
      ref={containerRef}
      id={id}
      data-stage-id={id}
      data-variant={variant}
      data-ready={isReady ? 'true' : 'false'}
      style={heroMaskStyle}
      className={cn(
        'relative flex w-full items-center justify-center overflow-hidden',
        aspectClass,
        isHero
          ? 'border-0 bg-transparent shadow-none backdrop-blur-none'
          : 'rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] dark:border-white/[0.1] dark:bg-[#09090B]',
        className,
      )}
    >
      {/* Mouse Parallax Wrapper */}
      <div
        ref={parallaxRef}
        className="h-full w-full will-change-transform"
      >
        {/* Organic 4.5s Breathing Presence Wrapper */}
        <div
          className={cn(
            'h-full w-full transition-opacity duration-500 will-change-transform',
            isReady ? 'opacity-100' : 'opacity-0',
            isReady && !reducedMotion && 'animate-avatar-breathe',
          )}
        >
          <canvas
            ref={canvasRef}
            aria-label={tag ?? `${variant} avatar animation`}
            role="img"
            className="block h-full w-full"
          />
        </div>
      </div>

      {/* Deliberate 3x3 LatticeLoader overlay while initial frames buffer / minimum delay elapses */}
      <div
        aria-hidden={isReady}
        className={cn(
          'pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 transition-opacity duration-500',
          isHero ? 'bg-transparent' : 'bg-[#FAFAFA]/75 dark:bg-[#09090B]/75',
          isReady ? 'opacity-0' : 'opacity-100',
        )}
      >
        <LatticeLoader label={`${variant} avatar buffering`} />
      </div>
    </div>
  );
}
