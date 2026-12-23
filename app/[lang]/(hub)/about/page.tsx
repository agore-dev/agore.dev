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
      <section data-surface="dark" className="relative overflow-hidden border-b-2 border-brand-mint bg-[#0a0f17] text-[#f4f7fb]">
        <div className="surface-grid pointer-events-none absolute inset-0 opacity-10" aria-hidden="true" />
        <div className="relative container-page py-20 md:py-28">
          <p className="eyebrow border-l-4 border-brand-mint pl-3 text-white/60">{copy.eyebrow}</p>
          <h1 className="display mt-7 max-w-5xl text-white">
            {copy.titleBefore}
            <span className="text-brand-mint">{copy.titleAccent}</span>
          </h1>
          <p className="mt-7 max-w-3xl text-[1.02rem] leading-[1.8] text-white/65 md:text-[1.12rem]">
            {copy.description}
          </p>
        </div>
      </section>

      <section className="container-page py-16 md:py-24" aria-labelledby="about-organization">
        <p className="eyebrow border-l-4 border-brand-mint pl-3">{copy.organizationEyebrow}</p>
        <div className="mt-8 grid gap-8 border border-foreground/20 bg-card p-7 shadow-[7px_7px_0_var(--brand-periwinkle)] md:grid-cols-2 md:p-10">
          <div>
            <h2 id="about-organization" className="h2-display">{copy.organizationTitle}</h2>
            <a
              href={siteConfig.xac}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 border border-brand-mint bg-brand-mint px-4 py-2 font-mono text-xs font-semibold text-[#111318] shadow-[3px_3px_0_var(--brand-periwinkle)]"
            >
              {copy.websiteLabel}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
          <p className="lede self-center">{copy.organizationDescription}</p>
        </div>
      </section>

      <section className="border-y border-border bg-muted/30 py-16 md:py-24" aria-labelledby="about-contact">
        <div className="container-page">
          <p className="eyebrow border-l-4 border-brand-periwinkle pl-3">{copy.contactEyebrow}</p>
          <h2 id="about-contact" className="h2-display mt-5">{copy.contactTitle}</h2>
          <p className="lede mt-5">{copy.contactDescription}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {contacts.map(({ label, note, href, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group flex min-h-44 flex-col justify-between border border-foreground/20 bg-card p-6 shadow-[5px_5px_0_var(--brand-mint)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--brand-mint)]"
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
