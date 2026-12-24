import type { Metadata } from 'next';
import { ArrowUpRight, AtSign, Globe, MessageCircle } from 'lucide-react';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { localizedMetadata } from '@/lib/i18n/metadata';
import { siteConfig } from '@/lib/shared';

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionaryFor(lang);
  return localizedMetadata({
    locale: lang,
    path: '/about',
    title: dict.aboutPage.metaTitle,
    description: dict.aboutPage.metaDescription,
  });
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = getDictionaryFor(lang).aboutPage;
  const contacts = [
    { label: copy.website, note: copy.websiteLabel, href: siteConfig.xac, Icon: Globe },
    { label: copy.x, note: 'X / Twitter', href: siteConfig.x, Icon: AtSign },
    { label: copy.discord, note: copy.discordNote, href: siteConfig.discord, Icon: MessageCircle },
  ];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-45 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]" aria-hidden="true" />
        <div className="relative container-page py-20 md:py-28">
          <div className="flex items-center gap-3">
            <span className="size-1.5 bg-brand-mint" aria-hidden="true" />
            <p className="eyebrow">{copy.eyebrow}</p>
          </div>
          <h1 className="display mt-8 max-w-5xl">
            {copy.titleBefore}
            <span className="text-brand-mint-ink">{copy.titleAccent}</span>
          </h1>
          <p className="mt-7 max-w-3xl text-[1.02rem] leading-8 text-muted-foreground md:text-[1.12rem]">
            {copy.description}
          </p>
        </div>
      </section>

      <section className="container-page py-20 md:py-28" aria-labelledby="about-organization">
        <div className="flex items-center gap-3">
          <span className="h-px w-8 bg-brand-mint" aria-hidden="true" />
          <p className="eyebrow">{copy.organizationEyebrow}</p>
        </div>
        <div className="brand-panel mt-8 grid gap-8 p-7 md:grid-cols-2 md:p-10">
          <div>
            <h2 id="about-organization" className="h2-display">{copy.organizationTitle}</h2>
            <a
              href={siteConfig.xac}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center gap-2 border border-brand-mint bg-brand-mint px-4 py-2 font-mono text-[15px] font-semibold text-[#111318] transition-colors hover:bg-brand-mint/85"
            >
              {copy.websiteLabel}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <p className="lede self-center">{copy.organizationDescription}</p>
        </div>
      </section>

      <section className="border-y border-border bg-secondary/35 py-20 md:py-28" aria-labelledby="about-contact">
        <div className="container-page">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-brand-periwinkle" aria-hidden="true" />
            <p className="eyebrow">{copy.contactEyebrow}</p>
          </div>
          <h2 id="about-contact" className="h2-display mt-5">{copy.contactTitle}</h2>
          <p className="lede mt-5">{copy.contactDescription}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {contacts.map(({ label, note, href, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="brand-panel group flex min-h-44 flex-col justify-between p-6 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-[0_24px_50px_-40px_rgba(17,19,24,0.35)]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center border border-brand-mint bg-brand-mint-soft text-brand-mint-ink dark:bg-brand-mint dark:text-[#111318]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="size-5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <div className="mt-8">
                  <p className="font-mono text-lg font-semibold break-words">{label}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{note}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
