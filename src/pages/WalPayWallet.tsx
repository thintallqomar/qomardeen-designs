import { useEffect } from 'react';
import PageSEO from '@/components/PageSEO';
import ReadingProgress from '@/components/ReadingProgress';
import FloatingBackButton from '@/components/FloatingBackButton';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import { CaseStudyEnd } from '@/components/caseStudy/CaseStudyParts';
import { WALPAY_CASE_STUDY as cs } from '@/content/builtInCaseStudies';
import Hero from './walpay/Hero';
import Story from './walpay/Story';
import Playground from './walpay/Playground';
import { Brief, Decisions, DesignSystem, Frames, Identity, MyPart, Website, useViewer } from './walpay/Sections';
import EdgeCases from './walpay/EdgeCases';
import { BODY, FONT_HREF, W } from './walpay/data';
import { Eyebrow, H2 } from './walpay/ui';

/**
 * WalPay has its own page, in the app's own look (lavender paper, deep plum, mint, Poppins and Inter).
 * The old WalPay page at /projects/walpay stays as it was; this one lives beside it.
 * The text for the card, search and the admin import lives in builtInCaseStudies.ts. Every amount on the page is sample data.
 */
const WalPayWallet = () => {
  const { viewer, openAt, websiteIndex } = useViewer();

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
      <PageSEO title={cs.seoTitle} description={cs.seoDescription} path={`/projects/${cs.slug}`} />
      <PageTransition>
        <div className="min-h-screen" style={{ background: W.paper }}>
          <ReadingProgress />
          <FloatingBackButton />
          <main>
            <Hero behanceUrl={cs.body.behanceUrl} />
            <Brief />
            <Story />

            <section id="try-walpay" className="scroll-mt-16 py-24 lg:py-36" style={{ background: W.paper, color: W.title, fontFamily: BODY }}>
              <div className="container-custom">
                <div className="max-w-4xl">
                  <Eyebrow>Try it</Eyebrow>
                  <H2>Send some money. Then break it.</H2>
                  <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: W.body }}>
                    This is the send flow, screen by screen, straight from the Figma file. Step through it with the arrows, from picking a recipient to the receipt. Then switch on a problem and see the screens I designed for it.
                  </p>
                </div>
                <div className="mt-16"><Playground /></div>
              </div>
            </section>

            <Identity />
            <Decisions />
            <EdgeCases />
            <DesignSystem />
            <Website onOpen={() => openAt(websiteIndex)} />
            <MyPart />
            <Frames onOpen={openAt} />
            <div className="bg-background text-foreground">
              <CaseStudyEnd next={cs.body.next} />
            </div>
          </main>
          <div className="bg-background text-foreground"><Footer /></div>
        </div>
      </PageTransition>
      {viewer}
    </>
  );
};

export default WalPayWallet;
