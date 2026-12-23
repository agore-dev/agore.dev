'use client';

import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { cn } from '@/lib/utils';
import { MOTION_EASE, useMotionPreferences } from './preferences';

/**
 * One-time construction guide line draw. Used on the brand page to reveal
 * center, baseline and divider guides without moving any content.
 */
export function DrawLine({
  orientation = 'horizontal',
  className,
  style,
  delay = 0,
  duration = 0.7,
}: {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20px' as never });
  const { reduced, compact } = useMotionPreferences();
  const axis = orientation === 'horizontal' ? 'scaleX' : 'scaleY';

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      data-motion-draw=""
      className={cn('pointer-events-none absolute', className)}
      style={{
        ...style,
        transformOrigin: orientation === 'horizontal' ? 'left center' : 'center top',
      }}
      initial={reduced ? false : { [axis]: 0 }}
      animate={inView || reduced ? { [axis]: 1 } : { [axis]: 0 }}
      transition={{
        duration: reduced ? 0 : compact ? Math.min(duration, 0.28) : duration,
        delay: reduced ? 0 : compact ? 0 : delay,
        ease: MOTION_EASE,
      }}
    />
  );
}
