import { Plus } from 'lucide-react';
import { Section, SectionHeading } from '@/components/site/section-heading';
import { getI18n } from '@/lib/i18n/dictionaries';

export async function Faq() {
  const { dict } = await getI18n();
  const copy = dict.home.faq;

  return (
    <Section id="faq" className="border-t border-border bg-muted/20">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
          />
        </div>

        <div className="divide-y divide-border border-y border-border">
          {copy.items.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[14px] font-medium text-foreground/85 transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus className="faq-plus size-4 shrink-0 text-muted-foreground transition-transform" />
              </summary>
              <p className="max-w-xl pb-5 text-[13px] leading-relaxed text-muted-foreground">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
