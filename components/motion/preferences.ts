'use client';

import { useSyncExternalStore } from 'react';
import type { Easing } from 'motion/react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const COMPACT_VIEWPORT_QUERY = '(max-width: 767px)';

export const MOTION_EASE: Easing = [0.21, 0.47, 0.32, 0.98];

function subscribe(onChange: () => void) {
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY);
  const compact = window.matchMedia(COMPACT_VIEWPORT_QUERY);
  reduced.addEventListener('change', onChange);
  compact.addEventListener('change', onChange);
  return () => {
    reduced.removeEventListener('change', onChange);
    compact.removeEventListener('change', onChange);
  };
}

function getSnapshot() {
  const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches ? '1' : '0';
  const compact = window.matchMedia(COMPACT_VIEWPORT_QUERY).matches ? '1' : '0';
  return `${reduced}${compact}`;
}

function getServerSnapshot() {
  return '00';
}

/**
 * Hydration-safe motion preferences.
 *
 * The server snapshot is always the full-motion desktop state so markup matches
 * during hydration. The client updates immediately afterwards when the user
 * prefers reduced motion or is on a compact viewport.
 */
export function useMotionPreferences() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    reduced: snapshot[0] === '1',
    compact: snapshot[1] === '1',
  };
}
