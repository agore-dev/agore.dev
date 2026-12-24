import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { Button } from '@/components/ui/button';
import { localePath } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/dictionaries';

export async function PrinciplesTeaser() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.principlesTeaser;

  return (
    <section id="principles" className="scroll-mt-24 border-y border-border bg-secondary/35 py-20 md:py-28">
      <div className="container-page">
        <BlurFade>
          <div className="brand-panel p-8 md:p-11">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-brand-mint" aria-hidden="true" />
                  <p className="eyebrow">{copy.eyebrow}</p>
                </div>
                <h2 className="h2-display mt-5">{copy.title}</h2>
                <p className="mt-5 text-[14px] leading-7 text-muted-foreground">{copy.description}</p>
              </div>
              <Button asChild variant="outline" className="shrink-0 border-border bg-card px-5 hover:bg-secondary">
                <Link href={localePath(locale, '/principles')}>
                  {copy.cta}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid gap-px border border-border bg-border md:grid-cols-3">
              {copy.pillars.map((pillar, index) => (
                <article key={pillar.title} className="relative bg-card p-5 pt-7 md:p-6 md:pt-8">
                  <span className={`absolute top-0 left-0 h-px w-12 ${index === 1 ? 'bg-brand-periwinkle' : 'bg-brand-mint'}`} aria-hidden="true" />
                  <span className="font-mono text-3xl font-extralight tracking-[-0.08em] text-foreground/30">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3 className="h3-display mt-5 !text-[1.25rem]">{pillar.title}</h3>
                  <p className="mt-3 text-[12.5px] leading-6 text-muted-foreground">{pillar.hint}</p>
                </article>
              ))}
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
