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
    <section id="principles" className="scroll-mt-24 border-t-2 border-brand-mint bg-[#0a0f17] py-20 text-[#f4f7fb] md:py-28">
      <div className="container-page">
        <BlurFade>
          <div className="border-2 border-foreground/20 bg-card p-8 text-foreground shadow-[8px_8px_0_var(--brand-mint)] md:p-11">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="eyebrow border-l-4 border-brand-mint pl-3">{copy.eyebrow}</p>
                <h2 className="h2-display mt-4">{copy.title}</h2>
                <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
                  {copy.description}
                </p>
              </div>
              <Button asChild variant="outline" className="shrink-0 px-5">
                <Link href={localePath(locale, '/principles')}>
                  {copy.cta}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-9 grid gap-px border border-foreground/20 bg-foreground/15 md:grid-cols-3">
              {copy.pillars.map((pillar, index) => (
                <div key={pillar.title} className="bg-card p-5 md:p-6">
                  <span className="inline-flex min-w-8 justify-center border border-brand-mint bg-brand-mint px-1.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#111318]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="mt-4 text-[15px] leading-snug font-semibold text-foreground">
                    {pillar.title}
                  </p>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                    {pillar.hint}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
