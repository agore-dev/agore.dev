import { BookOpen, Layers, ShieldCheck, Users } from 'lucide-react';
import { AgoreMark } from '@/components/agore/agore-mark';
import { Section, SectionHeading } from '@/components/site/section-heading';
import { getI18n } from '@/lib/i18n/dictionaries';

const icons = [Layers, BookOpen, ShieldCheck, Users];

export async function WhyAgore() {
  const { locale, dict } = await getI18n();
  const copy = dict.home.why;

  return (
    <Section id="about" className="border-t border-border">
      <SectionHeading
        eyebrow={copy.eyebrow}
        title={
          <>
            {copy.titleBefore}
            {locale === 'zh' ? '' : ' '}
            <span className="text-[#0b6b4b] dark:text-brand-mint">{copy.titleAccent}</span>
          </>
        }
        description={copy.description}
      />

      <div
        id="principles"
        className="mt-10 grid scroll-mt-24 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2"
      >
        {copy.items.map((item, index) => {
          const Icon = icons[index] ?? ShieldCheck;
          return (
            <div key={item.title} className="bg-card p-6 md:p-8">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground/60">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Icon className="size-4 text-brand-mint" />
              </div>
              <h3 className="mt-5 text-[15px] font-semibold">{item.title}</h3>
              <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <p className="eyebrow">{copy.originEyebrow}</p>
          <h3 className="h3-display mt-4">{copy.originTitle}</h3>
          {copy.originParagraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </div>
        <div className="flex items-center justify-center rounded-3xl border border-border bg-card p-10">
          <div className="text-center">
            <AgoreMark className="mx-auto size-28" />
            <p className="mt-6 font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              {copy.originPronounce}
            </p>
            <p className="mt-2 text-[12px] text-muted-foreground">{copy.originTagline}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
