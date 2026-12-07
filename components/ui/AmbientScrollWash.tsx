'use client';

import { useActiveSection } from '@/hooks/useActiveSection';
import { useTheme } from '@/context/ThemeContext';
import type { RouteId } from '@/config/site';

const DARK_SECTION_WASHES: Record<RouteId, string> = {
  hero: 'radial-gradient(60% 45% at 50% 24%, rgba(157, 104, 232, 0.11) 0%, rgba(216, 197, 165, 0.04) 45%, transparent 78%)',
  work: 'radial-gradient(62% 48% at 72% 38%, rgba(157, 104, 232, 0.1) 0%, rgba(201, 74, 109, 0.05) 48%, transparent 78%)',
  about: 'radial-gradient(60% 48% at 26% 42%, rgba(216, 197, 165, 0.08) 0%, rgba(157, 104, 232, 0.06) 50%, transparent 78%)',
  services: 'radial-gradient(62% 46% at 68% 45%, rgba(201, 74, 109, 0.07) 0%, rgba(157, 104, 232, 0.09) 48%, transparent 78%)',
  contact: 'radial-gradient(60% 48% at 45% 58%, rgba(216, 197, 165, 0.09) 0%, rgba(201, 74, 109, 0.06) 46%, transparent 78%)',
};

const LIGHT_SECTION_WASHES: Record<RouteId, string> = {
  hero: 'radial-gradient(60% 45% at 50% 24%, rgba(239, 230, 213, 0.55) 0%, transparent 74%)',
  work: 'radial-gradient(60% 48% at 74% 38%, rgba(198, 168, 124, 0.14) 0%, transparent 74%)',
  about: 'radial-gradient(58% 48% at 24% 44%, rgba(239, 230, 213, 0.48) 0%, transparent 74%)',
  services: 'radial-gradient(60% 46% at 68% 45%, rgba(198, 168, 124, 0.16) 0%, transparent 74%)',
  contact: 'radial-gradient(60% 48% at 46% 58%, rgba(239, 230, 213, 0.52) 0%, transparent 74%)',
};

export function AmbientScrollWash() {
  const { activeSection } = useActiveSection('/');
  const { theme, mounted } = useTheme();
  const isDark = mounted ? theme === 'dark' : false;

  const wash = isDark
    ? DARK_SECTION_WASHES[activeSection]
    : LIGHT_SECTION_WASHES[activeSection];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 transition-all duration-1000 ease-out"
      style={{ background: wash }}
    />
  );
}
