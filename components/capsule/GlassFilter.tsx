'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

export type GlassTier = 'refraction' | 'blur' | 'low-power';

export const GLASS_FILTER_ID = 'liquid-glass-refraction';

const REST_SCALE = 9;
const PRESSED_SCALE = 12; // ~33% increase, strictly <= 14

interface NavigatorWithConnection extends Navigator {
  connection?: {
    saveData?: boolean;
  };
}

function getServerGlassTier(): GlassTier {
  return 'blur';
}

function getClientGlassTier(): GlassTier {
  if (typeof window === 'undefined') {
    return 'blur';
  }

  const reducedTransparency = window.matchMedia(
    '(prefers-reduced-transparency: reduce)',
  ).matches;
  const highContrast = window.matchMedia('(prefers-contrast: more)').matches;
  if (reducedTransparency || highContrast) {
    return 'blur';
  }

  const nav = navigator as NavigatorWithConnection;
  const lowCores =
    typeof nav.hardwareConcurrency === 'number' &&
    nav.hardwareConcurrency > 0 &&
    nav.hardwareConcurrency <= 4;
  const saveData = Boolean(nav.connection?.saveData);
  if (lowCores || saveData) {
    return 'low-power';
  }

  const supportsBackdrop =
    typeof CSS !== 'undefined' &&
    (CSS.supports('backdrop-filter', 'blur(8px)') ||
      CSS.supports('-webkit-backdrop-filter', 'blur(8px)'));
  if (!supportsBackdrop) {
    return 'blur';
  }

  const ua = navigator.userAgent;
  const isChromium =
    ('chrome' in window || /Chrome|Chromium|Edg\//.test(ua)) &&
    !/Firefox|FxiOS/.test(ua);

  return isChromium ? 'refraction' : 'blur';
}

function subscribeGlassTier(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  const mqTransparency = window.matchMedia(
    '(prefers-reduced-transparency: reduce)',
  );
  const mqContrast = window.matchMedia('(prefers-contrast: more)');
  mqTransparency.addEventListener('change', callback);
  mqContrast.addEventListener('change', callback);
  return () => {
    mqTransparency.removeEventListener('change', callback);
    mqContrast.removeEventListener('change', callback);
  };
}

export function useGlassTier(): GlassTier {
  return useSyncExternalStore(
    subscribeGlassTier,
    getClientGlassTier,
    getServerGlassTier,
  );
}

let cachedDisplacementMap: string | null = null;

function generateCapsuleDisplacementMap(width: number, height: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return '';
  }

  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  const radius = height / 2;
  const bezel = Math.max(6, Math.round(height * 0.24));
  const leftCenterX = radius;
  const rightCenterX = width - radius;
  const centerY = radius;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Signed distance from capsule stadium perimeter (positive inside)
      const clampedX = Math.max(leftCenterX, Math.min(rightCenterX, px));
      const dx = px - clampedX;
      const dy = py - centerY;
      const distFromSpine = Math.hypot(dx, dy);
      const depthFromEdge = radius - distFromSpine;

      let r = 128;
      let g = 128;

      if (depthFromEdge >= 0 && depthFromEdge < bezel && distFromSpine > 0.001) {
        const edgeFactor = 1 - depthFromEdge / bezel;
        const curve = edgeFactor * edgeFactor * (3 - 2 * edgeFactor);
        const nx = dx / distFromSpine;
        const ny = dy / distFromSpine;

        // Bend edges smoothly while keeping center strictly neutral (128)
        r = Math.round(128 - nx * curve * 116);
        g = Math.round(128 - ny * curve * 116);
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

function getClientDisplacementMap(): string {
  if (typeof document === 'undefined') {
    return '';
  }
  if (cachedDisplacementMap === null) {
    cachedDisplacementMap = generateCapsuleDisplacementMap(144, 44);
  }
  return cachedDisplacementMap;
}

function subscribeNoop(): () => void {
  return () => {};
}

interface GlassFilterProps {
  readonly enabled: boolean;
  readonly isPressed: boolean;
  readonly reducedMotion: boolean;
}

export function GlassFilter({
  enabled,
  isPressed,
  reducedMotion,
}: GlassFilterProps) {
  const mapHref = useSyncExternalStore(
    subscribeNoop,
    getClientDisplacementMap,
    () => '',
  );
  const dispRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const currentScaleRef = useRef<number>(REST_SCALE);

  useEffect(() => {
    const node = dispRef.current;
    if (!enabled || !node) {
      return;
    }

    const target = isPressed && !reducedMotion ? PRESSED_SCALE : REST_SCALE;

    if (reducedMotion) {
      currentScaleRef.current = REST_SCALE;
      node.setAttribute('scale', String(REST_SCALE));
      return;
    }

    let rafId = 0;

    const tick = () => {
      const current = currentScaleRef.current;
      const diff = target - current;
      if (Math.abs(diff) < 0.08) {
        currentScaleRef.current = target;
        node.setAttribute('scale', target.toFixed(2));
        return;
      }
      const next = current + diff * 0.28;
      currentScaleRef.current = next;
      node.setAttribute('scale', next.toFixed(2));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, isPressed, reducedMotion]);

  if (!enabled || !mapHref) {
    return null;
  }

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={0}
      height={0}
      className="pointer-events-none fixed left-0 top-0 h-0 w-0 overflow-hidden"
    >
      <defs>
        <filter
          id={GLASS_FILTER_ID}
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={mapHref}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="displacementMap"
          />
          <feDisplacementMap
            ref={dispRef}
            in="SourceGraphic"
            in2="displacementMap"
            scale={REST_SCALE}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
