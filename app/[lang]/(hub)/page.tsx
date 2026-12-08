import { Hero } from '@/components/site/home/hero';
import { Projects } from '@/components/site/home/projects';
import { WhyAgore } from '@/components/site/home/why-agore';
import { Faq } from '@/components/site/home/faq';
import { OpenSourceCta } from '@/components/site/home/open-source-cta';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Projects />
      <WhyAgore />
      <Faq />
      <OpenSourceCta />
    </>
  );
}
