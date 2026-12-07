'use client';

import type { ReactNode } from 'react';
import { LazyMotion, domMax } from 'motion/react';

export function MotionProvider({ children }: { readonly children: ReactNode }) {
  return <LazyMotion features={domMax}>{children}</LazyMotion>;
}
