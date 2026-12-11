import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PageSEO from '@/components/PageSEO';
import { CaseStudyHeader, CaseStudyFrames, CaseStudyEnd } from '@/components/caseStudy/CaseStudyParts';
import ReadingProgress from '@/components/ReadingProgress';
import FloatingBackButton from '@/components/FloatingBackButton';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import ImageViewer from '@/components/ImageViewer';
import StickyScrollSection from '@/components/StickyScrollSection';


// Import all case study frames
import frame01 from '@/assets/uptime/frame-01.webp';
import frame02 from '@/assets/uptime/frame-02.webp';
import frame03 from '@/assets/uptime/frame-03.webp';
import frame04 from '@/assets/uptime/frame-04.webp';
import frame05 from '@/assets/uptime/frame-05.webp';
import frame06 from '@/assets/uptime/frame-06.webp';
import frame07 from '@/assets/uptime/frame-07.webp';
import frame08 from '@/assets/uptime/frame-08.webp';
import frame09 from '@/assets/uptime/frame-09.webp';
import frame10 from '@/assets/uptime/frame-10.webp';

const caseStudyImages = [
  { src: frame01, alt: 'UpTime CMMS case study cover', label: 'Cover' },
  { src: frame02, alt: 'Product overview: four user frustrations (high software costs, logging work offline, missed tasks, cumbersome audits) matched to four solutions (offline sync, SMS and WhatsApp reminders, simple pricing, a reports dashboard)', label: 'Product Overview' },
  { src: frame03, alt: 'Design approach: an offline-first, human-centred plan built on four features, an equipment registry, a maintenance scheduler, task alerts that work without data, and a digital logbook with reports', label: 'Design Approach' },
  { src: frame04, alt: 'Four-month timeline: research and interviews, then wireframes and user flows, then high-fidelity screens and handoff, then usability testing', label: 'Project Timeline' },
  { src: frame05, alt: 'User persona: Tunde Balogun, 38, an asset manager who maintains pumps and compressors at remote oilfield sites with poor internet', label: 'User Persona' },
  { src: frame06, alt: 'Empathy map for Tunde: he wants something simple that works offline, writes tasks in a notebook, photographs finished jobs and feels stressed when reports are delayed by bad network', label: 'Empathy Map' },
  { src: frame07, alt: 'UpTime brand identity: indigo and orange palette, Roboto type and the logo on signage, a laptop and merchandise', label: 'Brand Identity' },
  { src: frame08, alt: 'Team manager dashboard showing team size, efficiency, tasks due today and a list of critical issues to resolve', label: 'Dashboard' },
  { src: frame09, alt: 'Equipment registry with asset status counts and equipment cards, and a task detail screen for an oil and filter change', label: 'Key Features' },
  { src: frame10, alt: 'Settings screen with WhatsApp, SMS, calendar sync and cloud backup integrations', label: 'Settings & Integration' },
];

const stickyScrollItems = [
  {
    title: 'The Problem',
    subtitle: 'Discovery',
    description: 'Field technicians kept maintenance records in notebooks and WhatsApp messages. Where the internet was poor, logs went in late or got lost, tasks were missed and audits meant chasing paper. Enterprise maintenance software was too expensive for mid-sized teams.',
    image: frame02,
    imageAlt: 'Product overview: user frustrations matched to solutions',
  },
  {
    title: 'Who It Is For',
    subtitle: 'Research',
    description: 'The first month went to research and interviews. Our persona, Tunde, maintains pumps and compressors at remote oilfield sites with dust, heat and weak signal. He writes tasks in a notebook, photographs finished jobs and waits for network to update the official log. His need was simple: something that works offline.',
    image: frame06,
    imageAlt: 'Empathy map for Tunde, the field technician persona',
  },
  {
    title: 'The Solution',
    subtitle: 'Design',
    description: 'An offline-first web app. Technicians log work and photos without data, and everything syncs when signal returns. An equipment registry with QR codes, a maintenance scheduler and SMS or WhatsApp reminders keep tasks from slipping, and a dashboard shows managers overdue and critical work at a glance.',
    image: frame08,
    imageAlt: 'Team manager dashboard with critical issues',
  },
];


const UptimeProject = () => {
  const { t } = useTranslation();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const openViewer = (index: number) => {
    setViewerIndex(index);
    setViewerOpen(true);
  };


  return (
    <>
      <Navigation />
      <PageSEO title="UpTime CMMS — UI/UX Case Study by Qomardeen Tijani" description="How I designed UpTime, a maintenance and equipment tracking web app for asset-heavy teams." path="/projects/uptime" />
      <PageTransition>
        <div className="min-h-screen">
          <ReadingProgress />

          <FloatingBackButton />

          <main className="pt-14">
            <CaseStudyHeader
              badge="UI/UX Case Study"
              title="UpTime CMMS"
              lead="An offline-first maintenance app for field teams who work where the internet drops."
              facts={[{ label: t('caseStudy.role'), value: 'Product Designer (UI/UX)' }, { label: t('caseStudy.scope'), value: 'Research, UX, UI and brand' }, { label: t('caseStudy.timeline'), value: '4 months' }, { label: t('caseStudy.platform'), value: 'Web app (SaaS)' }]}
              liveUrl={"https://www.behance.net/gallery/239892845/UpTime"}
            />

            {/* Story: three steps */}
            <StickyScrollSection items={stickyScrollItems} />

            <CaseStudyFrames
              title={t('caseStudy.fullTitle')}
              blurb={t('caseStudy.fullBlurb')}
              frames={caseStudyImages}
              onOpen={openViewer}
            />

            <CaseStudyEnd next={{ title: 'WalPay', route: '/projects/walpay', blurb: 'Digital wallet and currency exchange, with trust-building mobile flows.' }} />
          </main>

          <Footer />

          <ImageViewer
            images={caseStudyImages}
            currentIndex={viewerIndex}
            isOpen={viewerOpen}
            onClose={() => setViewerOpen(false)}
            onNavigate={setViewerIndex}
          />
        </div>
      </PageTransition>
    </>
  );
};

export default UptimeProject;
