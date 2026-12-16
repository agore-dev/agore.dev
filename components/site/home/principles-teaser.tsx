import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Section } from '@/components/site/section-heading';
import { Button } from '@/components/ui/button';
import { localePath } from '@/lib/i18n/config';
import { getI18n } from '@/lib/i18n/dictionaries';

export async function PrinciplesTeaser() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.principlesTeaser;

  return (
    <Section id="principles" className="border-t border-border">
      <div className="rounded-3xl border border-border bg-card p-8 md:p-11">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2 className="h2-display mt-4">{copy.title}</h2>
            <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
              {copy.description}
            </p>
          </div>
          <Button asChild variant="outline" className="shrink-0 rounded-full px-5">
            <Link href={localePath(locale, '/principles')}>
              {copy.cta}
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-9 grid gap-4 border-t border-border pt-8 md:grid-cols-3">
          {copy.pillars.map((pillar, index) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-border bg-muted/25 p-5 md:p-6"
            >
              <span className="font-mono text-[10px] tracking-[0.18em] text-[#0b6b4b] dark:text-brand-mint">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p className="mt-3 text-[15px] leading-snug font-semibold text-foreground">
                {pillar.title}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                {pillar.hint}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
