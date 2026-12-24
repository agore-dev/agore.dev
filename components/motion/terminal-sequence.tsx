'use client';

import { useRef, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';
import { cn } from '@/lib/utils';
import { MOTION_EASE, useMotionPreferences } from './preferences';

export interface TerminalSequenceLine {
  text: string;
  tone?: 'default' | 'muted' | 'accent';
}

/**
 * Reveals the existing project terminal output in reading order: command first,
 * then each real output line. Lines occupy their final layout immediately, so
 * sequencing never shifts the card.
 */
export function TerminalSequence({
  command,
  lines,
  accentClassName,
}: {
  /** Pre-rendered (server-side Shiki) command line, or plain text. */
  command: ReactNode;
  lines: readonly TerminalSequenceLine[];
  accentClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' as never });
  const { reduced, compact } = useMotionPreferences();
  const show = inView || reduced;
  const duration = reduced ? 0 : compact ? 0.18 : 0.28;
  const lineDelay = compact ? 0.035 : 0.09;
  const baseDelay = compact ? 0.04 : 0.12;

  return (
    <div ref={ref} className="overflow-x-auto font-mono text-[15px] leading-6">
      {/* Inner block keeps left/right padding symmetric even when the content
          scrolls horizontally (padding on the scroller itself collapses). */}
      <div className="inline-block min-w-full px-6 py-5">
        <motion.p
          data-motion-reveal=""
          className="text-white/90"
          initial={reduced ? false : { opacity: 0 }}
          animate={show ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration, ease: MOTION_EASE }}
        >
          <span className={cn('mr-2 select-none', accentClassName)}>$</span>
          {command}
        </motion.p>
        <div className="mt-3 space-y-0.5">
          {lines.map((line, index) => (
            <motion.p
              key={`${line.text}-${index}`}
              data-motion-reveal=""
              className={cn(
                'whitespace-pre-wrap break-words sm:whitespace-pre sm:break-normal',
                line.tone === 'accent'
                  ? accentClassName
                  : line.tone === 'muted'
                    ? 'text-white/75'
                    : 'text-white/75',
              )}
              initial={reduced ? false : { opacity: 0, y: compact ? 0 : 2 }}
              animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: compact ? 0 : 2 }}
              transition={{
                duration,
                delay: reduced ? 0 : baseDelay + index * lineDelay,
                ease: MOTION_EASE,
              }}
            >
              {line.text || '\u00A0'}
            </motion.p>
            ))}
        </div>
      </div>
    </div>
  );
}
