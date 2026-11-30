import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight, Briefcase, CalendarDays, FileSignature, FileText, Lightbulb, PenTool, Rocket, Send,
} from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import ScrollReveal from '@/components/ScrollReveal';
import StaggeredReveal from '@/components/StaggeredReveal';
import Icon3D from '@/components/Icon3D';
import PageSEO from '@/components/PageSEO';
import InquiryForm from '@/components/InquiryForm';
import StickyHireBar from '@/components/StickyHireBar';
import HeroGlow from '@/components/HeroGlow';
import CVViewer from '@/components/CVViewer';
import Testimonials from '@/components/Testimonials';
import ContactLinks from '@/components/hire/ContactLinks';
import { openBooking } from '@/lib/booking';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type Kind = 'job' | 'project';
/** Jump to the enquiry form with "role" or "project" already chosen. */
const toForm = (kind: Kind) => () => {
  window.dispatchEvent(new CustomEvent('inquiry:kind', { detail: kind }));
};

const Hire = () => {
  const { t } = useTranslation();
  const [cvOpen, setCvOpen] = useState(false);

  // Full-time first (and a little larger); freelance and contract are equally real options beside it.
  const engagements: { icon: JSX.Element; title: string; body: string; cta: string; kind: Kind; lead?: boolean }[] = [
    { icon: <Briefcase />, title: t('hire.eng1Title'), body: t('hire.eng1Body'), cta: t('hire.eng1Cta'), kind: 'job', lead: true },
    { icon: <Rocket />, title: t('hire.eng2Title'), body: t('hire.eng2Body'), cta: t('hire.eng2Cta'), kind: 'project' },
    { icon: <FileSignature />, title: t('hire.eng3Title'), body: t('hire.eng3Body'), cta: t('hire.eng3Cta'), kind: 'job' },
  ];
  // Three stages: hand-off and delivery are one step (specs, then QA and launch support).
  const processSteps = [
    { icon: <Lightbulb />, title: t('hire.how1T'), description: t('hire.how1D') },
    { icon: <PenTool />, title: t('hire.how2T'), description: t('hire.how2D') },
    { icon: <Rocket />, title: t('hire.howShipT'), description: t('hire.howShipD') },
  ];
  const faqs = [1, 2, 3, 5].map(n => ({ q: t(`hire.faq${n}Q`), a: t(`hire.faq${n}A`) }));

  return (
    <>
      <Navigation />
      <PageSEO
        title="Hire Qomardeen Tijani — Product Designer (UI/UX), Available Now"
        description="Product Designer for fintech and SaaS teams. Open to remote full-time and freelance roles, available immediately. Book a call or download my CV."
        path="/hire"
      />
      <PageTransition>
        <div className="min-h-screen">
          <main className="pt-14">
            {/* ── Hero ── */}
            <section className="relative overflow-hidden section-padding">
              <HeroGlow />
              <div className="container-custom relative z-10">
                <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-center">
                  <ScrollReveal>
                    <div>
                      <p className="inline-flex max-w-full items-center gap-2 px-4 py-2 rounded-full border border-border bg-secondary/60 text-xs sm:text-sm font-medium mb-6">
                        <span className="relative flex h-2 w-2" aria-hidden="true">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 animate-ping motion-reduce:animate-none" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                        </span>
                        <span>
                          <span className="sm:hidden">{t('hire.badgeNow')}</span>
                          <span className="hidden sm:inline">{t('hire.badgeImmediately')}</span> · {t('hire.badgeTz')}
                        </span>
                      </p>
                      <h1 className="t-display">
                        {t('nav.hire').toLocaleLowerCase()}<span className="text-primary">.</span>
                      </h1>
                      <p className="mt-5 md:mt-6 text-xl md:text-2xl font-semibold tracking-tight max-w-xl">
                        {t('hire.h1a')} <span className="text-primary">{t('hire.h1b')}</span>
                      </p>
                      <p className="t-lead mt-3 max-w-xl mb-8">{t('hire.intro')}</p>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button type="button" onClick={e => openBooking(e.currentTarget)} aria-haspopup="dialog" className="btn-primary group">
                          <CalendarDays className="w-4 h-4" aria-hidden="true" />
                          {t('hire.bookCall')}
                          <ArrowRight className="w-4 h-4 rtl:rotate-180 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                        </button>
                        {/* Opens the CV over the page (download is inside the preview), so visitors stay on Hire */}
                        <button type="button" onClick={() => setCvOpen(true)} aria-haspopup="dialog" className="btn-outline">
                          <FileText className="w-4 h-4" aria-hidden="true" />
                          {t('hire.previewCv')}
                        </button>
                      </div>
                      {/* Direct lines, right where people look first (copy buttons beside email and phone) */}
                      <ContactLinks className="mt-8" />
                    </div>
                  </ScrollReveal>

                  {/* A compact way into the enquiry form further down */}
                  <ScrollReveal delay={0.1}>
                    <div className="inquiry-glass p-6 md:p-8">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary mb-5" aria-hidden="true">
                        <Send className="h-5 w-5" />
                      </span>
                      <h2 className="t-h3">{t('inquiry.title')}</h2>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t('hire.entrySub')}</p>
                      <div className="mt-6 grid auto-rows-fr gap-3">
                        {/* Two equal routes into the form: same secondary style, so neither competes with Book a call */}
                        <a href="#contact" onClick={toForm('job')} className="btn-outline hire-route justify-between">
                          {t('hire.entryJob')} <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                        </a>
                        <a href="#contact" onClick={toForm('project')} className="btn-outline hire-route justify-between">
                          {t('hire.entryProject')} <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </ScrollReveal>
                </div>
              </div>
            </section>

            {/* ── Ways to work together ── */}
            <section className="section-padding bg-muted/30">
              <div className="container-custom">
                <ScrollReveal>
                  <div className="mb-10 max-w-2xl">
                    <h2 className="t-h2 mb-3">{t('hire.waysTitle')}</h2>
                    <p className="text-muted-foreground">{t('hire.waysSub')}</p>
                  </div>
                </ScrollReveal>
                <StaggeredReveal className="grid md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)] gap-5" staggerDelay={0.1}>
                  {engagements.map(e => (
                    <div key={e.title} className={`card-elegant flex flex-col h-full ${e.lead ? 'border-primary/40 bg-primary/[0.04] md:p-8' : ''}`}>
                      <Icon3D variant="primary" size="md" className="mb-4">{e.icon}</Icon3D>
                      <h3 className={`${e.lead ? 't-h2 !text-2xl' : 't-h3'} mb-2`}>{e.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">{e.body}</p>
                      <a href="#contact" onClick={toForm(e.kind)} className={e.lead ? 'btn-primary self-start' : 'inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-primary hover:underline'}>
                        {e.cta} <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                      </a>
                    </div>
                  ))}
                </StaggeredReveal>
              </div>
            </section>

            {/* ── How I work ── */}
            <section className="section-padding">
              <div className="container-custom">
                <ScrollReveal>
                  <h2 className="t-h2 mb-10">{t('hire.howTitle')}</h2>
                </ScrollReveal>
                <StaggeredReveal className="grid md:grid-cols-3 gap-5" staggerDelay={0.1}>
                  {processSteps.map((s, i) => (
                    <div key={s.title} className="card-elegant h-full">
                      <div className="flex items-center justify-between mb-4">
                        <Icon3D variant="primary" size="md">{s.icon}</Icon3D>
                        <span className="text-sm font-semibold text-muted-foreground tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      </div>
                      <h3 className="font-semibold mb-1.5">{s.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{s.description}</p>
                    </div>
                  ))}
                </StaggeredReveal>
              </div>
            </section>

            {/* ── Testimonials (appears once real ones are added in src/data/testimonials.ts) ── */}
            <Testimonials />

            {/* ── FAQ ── */}
            <section className="section-padding bg-muted/30">
              <div className="container-custom">
                <div className="max-w-3xl">
                  <ScrollReveal>
                    <h2 className="t-h2 mb-8">{t('hire.faqTitle')}</h2>
                  </ScrollReveal>
                  <Accordion type="single" collapsible className="w-full">
                    {faqs.map((f, i) => (
                      <AccordionItem key={i} value={`faq-${i}`}>
                        <AccordionTrigger className="text-left text-base font-semibold">{f.q}</AccordionTrigger>
                        <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </div>
            </section>

            {/* ── Contact ── */}
            <section id="contact" className="section-padding scroll-mt-14">
              <div className="container-custom">
                <div className="max-w-3xl">
                  <ScrollReveal>
                    <div className="mb-10">
                      <h2 className="t-h2 mb-3">{t('hire.talkTitle')}</h2>
                      <p className="text-muted-foreground max-w-xl">{t('hire.talkBodyForm')}</p>
                    </div>
                  </ScrollReveal>
                  <ScrollReveal delay={0.1}>
                    <InquiryForm />
                  </ScrollReveal>
                </div>
              </div>
            </section>
          </main>
          <Footer />
        </div>
      </PageTransition>
      <StickyHireBar />
      <CVViewer open={cvOpen} onClose={() => setCvOpen(false)} />
    </>
  );
};

export default Hire;
