export type AvatarVariant = 'hero' | 'about';
export type AvatarTheme = 'light' | 'dark';

export const TOTAL_FRAMES = 63;
export const AVATAR_FPS = 16;

/**
 * Resolves the public URL for a 1-based avatar frame index (1..TOTAL_FRAMES).
 */
export function getFrameSrc(
  variant: AvatarVariant,
  theme: AvatarTheme,
  index: number,
): string {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, Math.trunc(index)));
  const padded = String(clamped).padStart(3, '0');
  return `/frames/${variant}-${theme}/frame_${padded}.webp`;
}
