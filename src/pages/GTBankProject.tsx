import { useEffect } from 'react';
import PageSEO from '@/components/PageSEO';
import ReadingProgress from '@/components/ReadingProgress';
import FloatingBackButton from '@/components/FloatingBackButton';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import { CaseStudyEnd } from '@/components/caseStudy/CaseStudyParts';
import { Audit, Boards, Hero, Modes } from './gtbank/Sections';
import { FONT_HREF, G, SEO, SLUG } from './gtbank/data';

/**
 * The GTBank practice redesign has its own page, in an audit-report look: warm paper, ink, Instrument Serif and Sans,
 * with GTCO's orange as the one loud colour. Its images are bundled (src/assets/gtbank), so they never depend on admin uploads.
 * The older admin copy of this project (gtbank-mobile-dashboard-redesign-practice) now redirects here.
 */
const GTBankProject = () => {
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
        <div className="min-h-screen" style={{ background: G.paper }}>
          <ReadingProgress />
          <FloatingBackButton />
          <main>
            <Hero />
            <Audit />
            <Boards />
            <Modes />
            <div className="bg-background text-foreground">
              <CaseStudyEnd next={{ title: 'Trakam', route: '/projects/trakam', blurb: 'More fintech, this time live: a spending tracker I designed and shipped.' }} />
            </div>
          </main>
          <div className="bg-background text-foreground"><Footer /></div>
        </div>
      </PageTransition>
    </>
  );
};

export default GTBankProject;
