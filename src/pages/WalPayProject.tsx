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


import frame01 from '@/assets/walpay/frame-01.webp';
import frame02 from '@/assets/walpay/frame-02.webp';
import frame03 from '@/assets/walpay/frame-03.webp';
import frame04 from '@/assets/walpay/frame-04.webp';
import frame05 from '@/assets/walpay/frame-05.webp';
import frame06 from '@/assets/walpay/frame-06.webp';
import frame07 from '@/assets/walpay/frame-07.webp';
import frame08 from '@/assets/walpay/frame-08.webp';
import frame09 from '@/assets/walpay/frame-09.webp';
import frame10 from '@/assets/walpay/frame-10.webp';
import frame11 from '@/assets/walpay/frame-11.webp';
import frame12 from '@/assets/walpay/frame-12.webp';
import frame13 from '@/assets/walpay/frame-13.webp';

const caseStudyImages = [
  { src: frame01, alt: 'WalPay Cover - UI/UX Case Study', label: 'Cover' },
  { src: frame02, alt: 'Product Overview - Digital Wallet Platform', label: 'Product Overview' },
  { src: frame03, alt: 'Frustrations and Solutions', label: 'Frustrations & Solutions' },
  { src: frame04, alt: 'Design Process - Double Diamond', label: 'Design Process' },
  { src: frame05, alt: 'User Persona - Sarah Jenkins', label: 'User Persona' },
  { src: frame06, alt: 'Empathy Mapping', label: 'Empathy Mapping' },
  { src: frame07, alt: 'User Flow', label: 'User Flow' },
  { src: frame08, alt: 'Website Design', label: 'Website Design' },
  { src: frame09, alt: 'Style Guide - Typography & Colors', label: 'Style Guide' },
  { src: frame10, alt: 'High Fidelity Mobile Designs - Onboarding', label: 'Onboarding Screens' },
  { src: frame11, alt: 'Send Money & Wallet Transactions', label: 'Send Money & Transactions' },
  { src: frame12, alt: 'Profile Settings & Preferences', label: 'Profile & Settings' },
  { src: frame13, alt: 'KYC Verification Flow', label: 'KYC Flow' },
];

const BEHANCE_URL = "https://www.behance.net/gallery/242927925/WalPay-UI-UX-Case-Study";

const stickyScrollItems = [
  {
    title: 'The Challenge',
    subtitle: 'Discovery',
    description: 'Cross-border transfers meant hidden fees, slow processing and no idea where the money was.',
    image: frame03,
    imageAlt: 'Frustrations and Solutions',
  },
  {
    title: 'Understanding Users',
    subtitle: 'Research',
    description: 'Expatriates and freelancers who send money abroad told us what they need: trust, speed and transparency.',
    image: frame05,
    imageAlt: 'User Persona - Sarah Jenkins',
  },
  {
    title: 'Mobile-First Experience',
    subtitle: 'Final Designs',
    description: 'Built for thumbs. Sending money went from 8 steps to 3, with live rates and instant confirmation.',
    image: frame10,
    imageAlt: 'Onboarding Screens',
  },
];


const WalPayProject = () => {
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
      <PageSEO title="WalPay — Fintech UI/UX Case Study by Qomardeen Tijani" description="How I designed WalPay, a digital wallet and currency exchange app for cross-border transfers." path="/projects/walpay" />
      <PageTransition>
        <div className="min-h-screen">
          <ReadingProgress />

          <FloatingBackButton />

          <main className="pt-14">
            <CaseStudyHeader
              badge="UI/UX Case Study"
              title="WalPay"
              lead="A digital wallet and currency exchange that takes the friction out of international transfers."
              facts={[{ label: t('caseStudy.role'), value: 'Product Designer (UI/UX)' }, { label: t('caseStudy.timeline'), value: '8 weeks' }, { label: t('caseStudy.platform'), value: 'iOS app & website' }]}
              liveUrl={BEHANCE_URL}
            />

            {/* Story: three steps */}
            <StickyScrollSection items={stickyScrollItems} />

            <CaseStudyFrames
              title={t('caseStudy.fullTitle')}
              blurb={t('caseStudy.fullBlurb')}
              frames={caseStudyImages}
              onOpen={openViewer}
            />

            <CaseStudyEnd next={{ title: 'This portfolio', route: '/projects/portfolio', blurb: 'How I designed and built the site you are on.' }} />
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

export default WalPayProject;
