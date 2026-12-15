import { Hero } from '@/components/site/home/hero';
import { Projects } from '@/components/site/home/projects';
import { PrinciplesTeaser } from '@/components/site/home/principles-teaser';
import { Faq } from '@/components/site/home/faq';
import { OpenSourceCta } from '@/components/site/home/open-source-cta';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Projects />
      <PrinciplesTeaser />
      <Faq />
      <OpenSourceCta />
    </>
  );
}
