'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  getLocaleFromPath,
  localeShortLabels,
  locales,
  swapLocalePath,
} from '@/lib/i18n/config';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({
  className,
  label = 'Language',
}: {
  className?: string;
  label?: string;
}) {
  const pathname = usePathname();
  const current = getLocaleFromPath(pathname);

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-border bg-card/60 p-0.5',
        className,
      )}
    >
      {locales.map((locale) => (
        <Link
          key={locale}
          href={swapLocalePath(pathname, locale)}
          hrefLang={locale}
          aria-current={current === locale ? 'true' : undefined}
          onClick={() => {
            document.cookie = `NEXT_LOCALE=${locale};path=/;max-age=31536000;samesite=lax`;
          }}
          className={cn(
            'rounded-full px-2 py-1 text-[10px] font-medium leading-none transition-colors',
            current === locale
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {localeShortLabels[locale]}
        </Link>
      ))}
    </div>
  );
}
