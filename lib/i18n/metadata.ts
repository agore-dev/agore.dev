import type { Metadata } from 'next';
import { localePath, type Locale } from './config';

export function localeAlternates(locale: Locale, path = '/'): Metadata['alternates'] {
  const clean = path === '/' ? '' : path;
  return {
    canonical: localePath(locale, clean || '/'),
    languages: {
      en: localePath('en', clean || '/'),
      zh: localePath('zh', clean || '/'),
      'x-default': localePath('en', clean || '/'),
    },
    types: { 'application/rss+xml': localePath(locale, '/blog/rss.xml') },
  };
}

export function localizedMetadata({
  locale,
  path = '/',
  title,
  description,
  image = '/og.png',
  type = 'website',
}: {
  locale: Locale;
  path?: string;
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
}): Metadata {
  return {
    title,
    description,
    alternates: localeAlternates(locale, path),
    openGraph: {
      type,
      title,
      description,
      url: localePath(locale, path),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}
