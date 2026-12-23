import { ArrowUpRight, Plus } from 'lucide-react';
import { BlurFade } from '@/components/magicui/blur-fade';
import { Section, SectionHeading } from '@/components/site/section-heading';
import { getI18n } from '@/lib/i18n/dictionaries';

export async function Faq() {
  const { dict } = await getI18n();
  const copy = dict.home.faq;

  return (
    <Section id="faq" className="border-t-2 border-border bg-background">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow={copy.eyebrow}
            title={copy.title}
            description={copy.description}
          />
        </div>

        <BlurFade>
          <div className="divide-y divide-border border border-foreground/20 bg-card shadow-[6px_6px_0_var(--brand-periwinkle)]">
            {copy.items.map((item) => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[14px] font-medium text-foreground/85 transition-colors hover:bg-muted/40 hover:text-foreground [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <Plus className="faq-plus size-4 shrink-0 text-brand-mint-ink transition-transform dark:text-brand-mint" />
                </summary>
                <div className="max-w-xl px-5 pb-5 text-[13px] leading-relaxed text-muted-foreground">
                  <p>{item.answer}</p>
                  {item.links && item.links.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {item.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[12px] text-foreground/80 underline decoration-brand-mint decoration-2 underline-offset-4 transition-colors hover:text-foreground hover:decoration-brand-periwinkle"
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
        </BlurFade>
      </div>
    </Section>
  );
}
