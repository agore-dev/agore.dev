'use client';

import { cn } from '@/lib/utils';

export function Meteors({ number = 14, className }: { number?: number; className?: string }) {
  const styles = Array.from({ length: number }, (_, idx) => ({
    top: '-5%',
    left: `${(idx * 37 + 11) % 100}%`,
    animationDelay: `${((idx * 13) % 50) / 10}s`,
    animationDuration: `${4 + (idx % 4)}s`,
  }));

  return (
    <div aria-hidden="true" className={className}>
      {styles.map((style, idx) => (
        <span
          key={idx}
          className="pointer-events-none absolute size-0.5 rotate-[215deg] animate-[meteor_linear_infinite] rounded-full bg-brand-mint shadow-[0_0_0_1px_rgba(104,224,180,0.1)] before:absolute before:top-1/2 before:h-px before:w-[60px] before:-translate-y-1/2 before:bg-gradient-to-r before:from-brand-mint before:to-transparent before:content-['']"
          style={style}
        />
      ))}
    </div>
  );
}
