import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Clock, Sparkles } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPosts } from '@/lib/blog';
import { isLocale, localePath } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { formatDate } from '@/lib/i18n/format';
import { localizedMetadata } from '@/lib/i18n/metadata';
import { siteConfig } from '@/lib/shared';

type PageParams = Promise<{ lang: string }>;

export async function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionaryFor(lang);
  const meta = localizedMetadata({
    locale: lang,
    path: '/blog',
    title: dict.blogPage.metaTitle,
    description: dict.blogPage.metaDescription,
  });
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      types: { 'application/rss+xml': localePath(lang, '/blog/rss.xml') },
    },
  };
}

export default async function BlogPage({ params }: { params: PageParams }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang;
  const dict = getDictionaryFor(locale);
  const copy = dict.blogPage;
  const posts = getPosts(locale);
  const [featured, ...rest] = posts;

  return (
    <div className="container-page py-14 md:py-20">
      <div className="max-w-2xl">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="h2-display mt-4 md:text-[3.8rem]">{copy.title}</h1>
        <p className="lede mt-5">{copy.description}</p>
      </div>

      {featured && (
        <BlurFade className="mt-12" delay={0.05}>
          <Link
            href={featured.url}
            className="group relative grid overflow-hidden rounded-3xl border border-white/10 bg-[#0a0f17] text-white lg:grid-cols-[1.3fr_0.7fr]"
          >
            <div className="relative z-10 p-7 md:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-brand-mint/25 bg-brand-mint/10 text-brand-mint">
                  <Sparkles className="size-3" /> {copy.featured}
                </Badge>
                {featured.data.tags.map((tag) => (
                  <span key={tag} className="font-mono text-[10px] text-white/35">
                    #{tag}
                  </span>
                ))}
              </div>
              <h2 className="mt-6 max-w-2xl text-[1.8rem] leading-[1.1] font-semibold tracking-[-0.035em] text-white md:text-[2.6rem]">
                {featured.data.title}
              </h2>
              <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-white/50">
                {featured.data.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-white/35">
                <span>{featured.data.author}</span>
                <span className="size-1 rounded-full bg-white/20" />
                <span>{formatDate(featured.data.date, locale)}</span>
                <span className="size-1 rounded-full bg-white/20" />
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3" /> {featured.data.readingTime}
                </span>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-[12.5px] font-medium text-brand-mint">
                {copy.readPost}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
            <div className="relative hidden overflow-hidden border-l border-white/8 lg:block">
              <div className="surface-grid absolute inset-0 opacity-[0.15]" />
              <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(104,224,180,0.18),transparent)]" />
              <div className="relative flex h-full flex-col justify-between p-8">
                <span className="font-mono text-[10px] tracking-[0.2em] text-white/30 uppercase">
                  {copy.notesLabel}
                </span>
                <div className="space-y-2 font-mono text-[10px] text-white/40">
                  {copy.sidebar.map((line, index) => (
                    <p key={line}>
                      0{index + 1} · {line}
                    </p>
                  ))}
                </div>
                <ArrowUpRight className="size-6 text-brand-mint" />
              </div>
            </div>
          </Link>
        </BlurFade>
      )}

      {rest.length > 0 && (
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post, i) => (
            <BlurFade key={post.url} delay={0.06 + i * 0.05}>
              <Link
                href={post.url}
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-[0_20px_50px_-36px_rgba(21,45,79,0.5)]"
              >
                <div className="flex items-center gap-2">
                  {post.data.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[9.5px] text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="mt-4 text-[1.15rem] leading-snug font-semibold tracking-[-0.02em] text-foreground">
                  {post.data.title}
                </h3>
                <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">
                  {post.data.description}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-[10.5px] text-muted-foreground">
                  <span>{formatDate(post.data.date, locale)}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-3" />
                    {post.data.readingTime}
                  </span>
                </div>
              </Link>
            </BlurFade>
          ))}
        </div>
      )}

      <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-2xl border border-border bg-muted/30 p-7 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[1.05rem] font-semibold">{copy.buildInOpenTitle}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">{copy.buildInOpenText}</p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href={siteConfig.github} target="_blank" rel="noreferrer">
            {copy.followGithub}
            <ArrowUpRight className="size-4" />
          </Link>
        </Button>
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-border pt-6 text-[12px] text-muted-foreground">
        <Link href={`${localePath(locale)}#projects`} className="hover:text-foreground">
          {copy.browseProjects} →
        </Link>
        <Link href={localePath(locale, '/blog/rss.xml')} className="hover:text-foreground">
          RSS
        </Link>
      </div>
    </div>
  );
}
