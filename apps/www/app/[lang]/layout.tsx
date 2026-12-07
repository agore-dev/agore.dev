import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/noto-serif/700.css';
import '@fontsource/noto-serif-sc/700.css';
import '../global.css';
import { Providers } from '../providers';
import { htmlLang, isLocale, localePath, locales, type Locale } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { siteConfig } from '@/lib/shared';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfcff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1017' },
  ],
};

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionaryFor(lang);
  const url = localePath(lang);

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: dict.meta.title,
      template: `%s — Agore`,
    },
    description: dict.meta.description,
    applicationName: 'Agore',
    keywords:
      lang === 'zh'
        ? ['Agentic AI', 'AI agents', '开源', '开发者工具', 'AI 生态', 'Agent 基础设施']
        : [
            'agentic AI',
            'AI agents',
            'open source',
            'developer tools',
            'AI ecosystem',
            'agent infrastructure',
          ],
    authors: [{ name: 'Agore', url: siteConfig.url }],
    creator: 'Agore',
    alternates: {
      canonical: url,
      languages: {
        en: localePath('en'),
        zh: localePath('zh'),
        'x-default': localePath('en'),
      },
      types: { 'application/rss+xml': localePath(lang, '/blog/rss.xml') },
    },
    icons: {
      icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
      apple: [{ url: '/app-icon.svg' }],
    },
    openGraph: {
      type: 'website',
      locale: lang === 'zh' ? 'zh_CN' : 'en_US',
      url,
      siteName: 'Agore',
      title: dict.meta.title,
      description: dict.meta.description,
      images: [
        {
          url: '/og.png',
          width: 1200,
          height: 630,
          alt: dict.meta.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.meta.title,
      description: dict.meta.description,
      images: ['/og.png'],
      creator: '@agoredev',
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const locale = lang as Locale;
  const dict = getDictionaryFor(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Agore',
    url: siteConfig.url,
    logo: `${siteConfig.url}/app-icon.svg`,
    description: dict.meta.description,
    sameAs: [siteConfig.github, siteConfig.x],
  };

  return (
    <html lang={htmlLang[locale]} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <Providers>{children}</Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
