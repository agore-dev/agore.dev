import { ArrowUpRight, Plus } from 'lucide-react';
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
              <div className="max-w-xl pb-5 text-[13px] leading-relaxed text-muted-foreground">
                <p>{item.answer}</p>
                {item.links && item.links.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {item.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[12px] text-foreground/80 underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/40"
                      >
                        {link.label}
                        <ArrowUpRight className="size-3" />
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}
