import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import PageSEO from '@/components/PageSEO';
import ReadingProgress from '@/components/ReadingProgress';
import FloatingBackButton from '@/components/FloatingBackButton';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import CaseVideo from '@/components/caseStudy/CaseVideo';
import { CaseStudyEnd } from '@/components/caseStudy/CaseStudyParts';
import { TRAKAM_CASE_STUDY as cs } from '@/content/builtInCaseStudies';
import Hero from './trakam/Hero';
import Story from './trakam/Story';
import Playground from './trakam/Playground';
import { Decisions, DesignSystem, Learned, MonthInColour, Shipped, TheEnd } from './trakam/Sections';
import { FONT, T } from './trakam/data';
import walkVideo from '@/assets/trakam/walkthrough.mp4';
import walkPoster from '@/assets/trakam/walkthrough-poster.webp';

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

/**
 * Trakam has its own page, in the app's own look (dark navy, periwinkle, a colour per category,
 * Plus Jakarta Sans). The text for the card, search and the admin import still lives in
 * builtInCaseStudies.ts. Every naira amount on the page is sample data.
 */
const TrakamProject = () => {
  const reduce = useReducedMotion();
  const live = cs.body.behanceUrl || 'https://spending-tracker-web.onrender.com/';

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
        <div className="min-h-screen" style={{ background: T.bg }}>
          <ReadingProgress />
          <FloatingBackButton />
          <main>
            <Hero liveUrl={live} />
            <Story />
            <MonthInColour />

            <section id="try-trakam" className="scroll-mt-16 py-24 lg:py-36" style={{ background: T.bg, color: T.text, fontFamily: FONT }}>
              <div className="container-custom">
                <p className="text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: T.wait }}>Try it</p>
                <h2 className="mt-4 max-w-4xl text-[clamp(2.4rem,5vw,4.5rem)] font-extrabold leading-[1] tracking-[-0.05em]">
                  Don't take my word for it. <span style={{ color: T.action }}>Run it.</span>
                </h2>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed" style={{ color: T.muted }}>
                  This is Trakam's maths, running on this page with sample numbers. Send an alert, sort it, move through the month and count your cash.
                </p>
                <div className="mt-16"><Playground /></div>
              </div>
            </section>

            <Decisions />
            <DesignSystem />

            <section className="py-24 lg:py-32" style={{ background: T.deep, color: T.text, fontFamily: FONT }}>
              <div className="container-custom">
                <p className="text-sm font-semibold uppercase tracking-[0.2em]" style={{ color: T.action }}>The app, tap by tap</p>
                <h2 className="mt-4 max-w-3xl text-[clamp(2.2rem,4.5vw,4rem)] font-extrabold leading-[1] tracking-[-0.05em]">One take, from onboarding to light mode.</h2>
                <p className="mt-5 max-w-2xl" style={{ color: T.muted }}>Made from the Figma screens, with sample amounts. Every step works in the live app.</p>
                <motion.div className="mt-12" initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: '-10% 0px' }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                  <CaseVideo src={walkVideo} poster={walkPoster} label="Trakam walkthrough: onboarding, sorting a payment, budgets, insights, counting cash and light mode" />
                </motion.div>
              </div>
            </section>

            <Shipped />
            <Learned />
            <TheEnd liveUrl={live} />
            <div className="bg-background text-foreground">
              <CaseStudyEnd next={cs.body.next} />
            </div>
          </main>
          <div className="bg-background text-foreground"><Footer /></div>
        </div>
      </PageTransition>
    </>
  );
};

export default TrakamProject;
