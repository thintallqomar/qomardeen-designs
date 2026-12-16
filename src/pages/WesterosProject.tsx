import { useEffect } from 'react';
import PageSEO from '@/components/PageSEO';
import ReadingProgress from '@/components/ReadingProgress';
import FloatingBackButton from '@/components/FloatingBackButton';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import { CaseStudyEnd } from '@/components/caseStudy/CaseStudyParts';
import { Brief, Cast, Close, Decisions, Forge, Hero, Houses, Modes, Play, Tincture, TwoLooks, Words } from './westeros/Sections';
import { FONT_HREF, SEO, SLUG, T } from './westeros/data';

/**
 * Westeros Trivia has its own page, drawn as a roll of arms like the game: each section is one heraldic field and its
 * type follows the rule of tincture, in Grenze Gotisch and Atkinson Hyperlegible Next. Everything shown is the app's own:
 * its tokens, real questions, houses and cast (src/pages/westeros/data.ts) and screenshots of the live app (src/assets/westeros).
 */
const WesterosProject = () => {
  useEffect(() => {
    if (document.querySelector(`link[href="${FONT_HREF}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = FONT_HREF;
    document.head.appendChild(l);
  }, []);

  return (
    <>
      <Navigation />
      <PageSEO title={SEO.title} description={SEO.description} path={`/projects/${SLUG}`} />
      <PageTransition>
        <div className="min-h-screen" style={{ background: T.ground }}>
          <ReadingProgress />
          <FloatingBackButton />
          <main>
            <Hero />
            <Words />
            <Brief />
            <Play />
            <Forge />
            <TwoLooks />
            <Tincture />
            <Houses />
            <Cast />
            <Modes />
            <Decisions />
            <Close />
            <div className="bg-background text-foreground">
              <CaseStudyEnd next={{ title: 'Trakam', route: '/projects/trakam', blurb: 'Another product I designed and shipped: a spending tracker that reads bank alerts.' }} />
            </div>
          </main>
          <div className="bg-background text-foreground"><Footer /></div>
        </div>
      </PageTransition>
    </>
  );
};

export default WesterosProject;
