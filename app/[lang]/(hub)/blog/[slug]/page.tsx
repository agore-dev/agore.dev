import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { getMDXComponents } from '@/components/mdx';
import { getPost, getPosts, getRelatedPosts } from '@/lib/blog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isLocale, localePath, locales } from '@/lib/i18n/config';
import { getDictionaryFor } from '@/lib/i18n/dictionaries';
import { formatDate } from '@/lib/i18n/format';
import { localizedMetadata } from '@/lib/i18n/metadata';
import { siteConfig } from '@/lib/shared';

type PageParams = Promise<{ lang: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    getPosts(lang).map((post) => ({ lang, slug: post.slugs[0] })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const post = getPost(lang, [slug]);
  if (!post) return {};

  const meta = localizedMetadata({
    locale: lang,
    path: `/blog/${slug}`,
    title: post.data.title,
    description: post.data.description ?? '',
    type: 'article',
  });

  return {
    ...meta,
    openGraph: {
      ...meta.openGraph,
      type: 'article',
      publishedTime: post.data.date,
      authors: [post.data.author],
      tags: post.data.tags,
    },
  };
}

export default async function BlogPost({ params }: { params: PageParams }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const locale = lang;
  const dict = getDictionaryFor(locale);
  const copy = dict.blogPage;
  const post = getPost(locale, [slug]);
  if (!post) notFound();

  const MDX = post.data.body;
  const related = getRelatedPosts(locale, [slug], 2);

  return (
    <div className="container-page py-12 md:py-16">
      <Link
        href={localePath(locale, '/blog')}
        className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> {copy.backToBlog}
      </Link>

      <article className="mx-auto mt-8 max-w-[760px]">
        <div className="flex flex-wrap items-center gap-2">
          {post.data.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="font-mono">
              {tag}
            </Badge>
          ))}
        </div>

        <h1 className="mt-5 text-[2.1rem] leading-[1.06] font-semibold tracking-[-0.045em] text-foreground md:text-[3.2rem]">
          {post.data.title}
        </h1>
        <p className="mt-5 text-[1.05rem] leading-relaxed text-muted-foreground">
          {post.data.description}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-4 border-y border-border py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-mint/30 to-brand-periwinkle/30 font-mono text-[10px] font-semibold text-foreground">
              {post.data.author
                .split(' ')
                .map((part) => part[0])
                .slice(0, 2)
                .join('')}
            </span>
            <div>
              <p className="text-[12px] font-medium">{post.data.author}</p>
              <p className="text-[10.5px] text-muted-foreground">
                {post.data.role ?? 'Agore'} · {formatDate(post.data.date, locale)}
              </p>
            </div>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Clock className="size-3" />
            {post.data.readingTime}
          </span>
        </div>

        <div className="article-prose mt-10">
          <MDX components={getMDXComponents()} />
        </div>

        <div className="mt-14 rounded-2xl border border-border bg-muted/35 p-7">
          <p className="eyebrow">{copy.ctaEyebrow}</p>
          <h2 className="mt-2 text-[1.15rem] font-semibold">{copy.ctaTitle}</h2>
          <p className="mt-1.5 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
            {copy.ctaText}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm" className="rounded-full">
              <Link href={`${localePath(locale)}#projects`}>
                {copy.browseProjects} <ArrowRight className="size-3.5" />
              </Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="rounded-full">
              <Link href={localePath(locale, '/principles')}>{copy.howItWorks}</Link>
            </Button>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <div className="mx-auto mt-16 max-w-[900px] border-t border-border pt-10">
          <p className="eyebrow">{copy.keepReading}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.url}
                href={item.url}
                className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-foreground/15"
              >
                <p className="font-mono text-[10px] text-muted-foreground">
                  {formatDate(item.data.date, locale)}
                </p>
                <h3 className="mt-2 text-[14px] leading-snug font-semibold group-hover:underline">
                  {item.data.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-[12px] text-muted-foreground">
                  {item.data.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.data.title,
            description: post.data.description ?? '',
            datePublished: post.data.date,
            inLanguage: locale,
            author: { '@type': 'Person', name: post.data.author },
            publisher: { '@type': 'Organization', name: 'Agore' },
            mainEntityOfPage: `${siteConfig.url}${post.url}`,
          }),
        }}
      />
    </div>
  );
}
