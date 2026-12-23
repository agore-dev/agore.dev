'use client';

import { useRef } from 'react';
import { motion, useInView, type Variants } from 'motion/react';
import { cn } from '@/lib/utils';
import { MOTION_EASE, useMotionPreferences } from '@/components/motion/preferences';

interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  variant?: Variants;
  duration?: number;
  delay?: number;
  offset?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  inViewMargin?: string;
  blur?: string;
}

// Default blur is intentionally empty: the motion system uses restrained
// translate/opacity entrances rather than heavy blur filters.

export function BlurFade({
  children,
  className,
  variant,
  duration = 0.42,
  delay = 0,
  offset = 10,
  direction = 'up',
  inViewMargin = '-60px',
  blur = '',
}: BlurFadeProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: inViewMargin as never });
  const { reduced, compact } = useMotionPreferences();
  const resolvedOffset = reduced ? 0 : compact ? Math.min(offset, 6) : offset;
  const resolvedDuration = reduced ? 0 : compact ? Math.min(duration, 0.28) : duration;
  const resolvedDelay = reduced ? 0 : compact ? Math.min(delay, 0.12) : delay;
  const resolvedBlur = compact || reduced ? '' : blur === '0px' ? '' : blur;
  const defaultVariants: Variants = {
    hidden: {
      y: direction === 'up' ? resolvedOffset : direction === 'down' ? -resolvedOffset : 0,
      x: direction === 'left' ? resolvedOffset : direction === 'right' ? -resolvedOffset : 0,
      opacity: 0,
      ...(resolvedBlur ? { filter: `blur(${resolvedBlur})` } : {}),
    },
    visible: {
      x: 0,
      y: 0,
      opacity: 1,
      ...(resolvedBlur ? { filter: 'blur(0px)' } : {}),
    },
  };

  return (
    <motion.div
      ref={ref}
      data-motion-reveal=""
      initial={reduced ? false : 'hidden'}
      animate={inView ? 'visible' : 'hidden'}
      variants={variant ?? defaultVariants}
      transition={{
        delay: resolvedDelay,
        duration: resolvedDuration,
        ease: MOTION_EASE,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
