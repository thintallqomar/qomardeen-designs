import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowRight, Check, CloudOff, MessageCircle, Camera, LayoutGrid } from 'lucide-react';
import PageSEO from '@/components/PageSEO';
import { CaseStudyHeader, CaseStudyFrames, CaseStudyEnd } from '@/components/caseStudy/CaseStudyParts';
import ReadingProgress from '@/components/ReadingProgress';
import FloatingBackButton from '@/components/FloatingBackButton';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import PageTransition from '@/components/PageTransition';
import ImageViewer from '@/components/ImageViewer';
import ScrollReveal from '@/components/ScrollReveal';
import UptimeDemo, { type DemoGo, type DemoHandle, type TourState } from '@/components/uptime/UptimeDemo';
import BeforeAfter, { type Shot } from '@/components/uptime/BeforeAfter';

import slide01 from '@/assets/uptime/redesign/slide-01.webp';
import slide02 from '@/assets/uptime/redesign/slide-02.webp';
import slide03 from '@/assets/uptime/redesign/slide-03.webp';
import slide04 from '@/assets/uptime/redesign/slide-04.webp';
import slide05 from '@/assets/uptime/redesign/slide-05.webp';
import slide06 from '@/assets/uptime/redesign/slide-06.webp';
import slide07 from '@/assets/uptime/redesign/slide-07.webp';
import slide08 from '@/assets/uptime/redesign/slide-08.webp';
import slide09 from '@/assets/uptime/redesign/slide-09.webp';
import slide10 from '@/assets/uptime/redesign/slide-10.webp';
import beforeLanding from '@/assets/uptime/redesign/before-landing.webp';
import afterLanding from '@/assets/uptime/redesign/after-landing.webp';
import afterLandingMobile from '@/assets/uptime/redesign/after-landing-mobile.webp';
import beforeSignup from '@/assets/uptime/redesign/before-signup.webp';
import afterSignup from '@/assets/uptime/redesign/after-signup.webp';
import beforeOnboarding from '@/assets/uptime/redesign/before-onboarding.webp';
import afterOnboarding from '@/assets/uptime/redesign/after-onboarding.webp';

/*
 * UpTime CMMS case study, built as its own page (not the admin template): the story told
 * around a working demo of the product, so a visitor can try the core idea, not just read it.
 * Every claim here comes from the UpTime slides or the CV. No invented numbers.
 */

const slides = [
  { src: slide01, alt: 'UpTime case study cover: a web app for maintenance scheduling, asset tracking and compliance that works offline, built over four months in Figma', label: 'Cover' },
  { src: slide02, alt: 'Product overview: the vision, the project scope, and four problems that slowed teams down, each paired with what UpTime does instead: simple pricing, offline sync, instant reminders and a reports dashboard', label: 'Product overview' },
  { src: slide03, alt: 'Design approach: offline-first and human-centred, built on four features, an equipment registry, a maintenance scheduler, task assignment and alerts, and a service logbook with reports', label: 'Design approach' },
  { src: slide04, alt: 'Project timeline over four months: research and ideation, wireframes and user flow, high-fidelity design and developer handoff, then testing and iteration', label: 'Project timeline' },
  { src: slide05, alt: 'User persona: Tunde Balogun, 38, a field technician in Delta State who maintains equipment at remote oilfield sites with poor internet, with his background, goals and challenges', label: 'User persona' },
  { src: slide06, alt: 'Empathy map for Tunde: what he says, thinks, does and feels, from wanting something simple that works offline to feeling stressed when reports are delayed by bad network', label: 'Empathy map' },
  { src: slide07, alt: 'UpTime brand identity: the logo on light, blue and dark backgrounds, the colour palette with brand blue and status colours, and the Inter typeface', label: 'Brand identity' },
  { src: slide08, alt: 'Team dashboard showing team members, efficiency, tasks due today and critical issues to resolve, next to the key features', label: 'Dashboard' },
  { src: slide09, alt: 'Equipment registry with asset status counts and equipment cards, and a task detail screen for an oil change and filter replacement', label: 'Equipment registry and tasks' },
  { src: slide10, alt: 'Settings screen with WhatsApp Business, SMS gateway, calendar sync and backup storage integrations, three of four connected', label: 'Settings and integrations' },
];

const summary = [
  { k: 'The problem', v: 'Field technicians logged maintenance in notebooks and WhatsApp. Where the internet was poor, records came in late or got lost, tasks were missed and audits meant chasing paper.' },
  { k: 'What I designed', v: 'An offline-first maintenance web app: equipment registry, tasks with checklists and photos, SMS and WhatsApp reminders, and a manager dashboard. I also designed sign-in, payments, support and the landing page.' },
  { k: 'The result', v: 'We demoed it to about five senior engineers. Their feedback was encouraging, and some said they would use the product once it launched.' },
];

const tunde = [
  { k: 'Says', v: '“I just want something simple that works offline.”' },
  { k: 'Thinks', v: '“I hope my supervisor believes I actually completed the job.”' },
  { k: 'Does', v: 'Writes tasks in a small notebook and photographs finished work on his phone.' },
  { k: 'Feels', v: 'Stressed when reports are delayed because the network failed.' },
];

type Decision = { pain: string; title: string; body: string; Icon: typeof CloudOff; go: DemoGo; cta: string };
const decisions: Decision[] = [
  {
    pain: 'Logging work offline',
    title: 'Offline first, not an offline fallback',
    body: 'Every tap saves on the device first, and a counter shows what is still waiting to sync. Nothing a technician does depends on the signal, and nothing is lost when it drops.',
    Icon: CloudOff,
    go: { screen: 'task', role: 'technician', offline: true },
    cta: 'Lose the signal mid-task',
  },
  {
    pain: 'Missed maintenance tasks',
    title: 'Reminders where people already are',
    body: 'Technicians already send reports on WhatsApp. So reminders and updates go out on WhatsApp, with SMS as the fallback that needs no data.',
    Icon: MessageCircle,
    go: { screen: 'settings', role: 'manager' },
    cta: 'See the reminder channels',
  },
  {
    pain: '“Will my supervisor believe I did it?”',
    title: 'Work that carries its own proof',
    body: 'Each task has a checklist and photos, and it can only be completed once every step is ticked. The record shows what was done and when.',
    Icon: Camera,
    go: { screen: 'task', role: 'technician' },
    cta: 'Open a task',
  },
  {
    pain: 'Managers chasing paper',
    title: 'One screen for the manager',
    body: 'The dashboard ranks critical issues by urgency next to team, task and efficiency numbers, and each issue is one click from resolved.',
    Icon: LayoutGrid,
    go: { screen: 'dashboard', role: 'manager' },
    cta: 'Open the dashboard',
  },
];

const phases = [
  { n: '01', t: 'Research', d: 'How field teams record maintenance today, and where it breaks.' },
  { n: '02', t: 'Wireframes and flows', d: 'User flows and information architecture for managers and technicians.' },
  { n: '03', t: 'High fidelity and handoff', d: 'Final screens, the design system and developer handoff in Figma.' },
  { n: '04', t: 'Usability testing', d: 'Testing the flows, then a demo with senior engineers.' },
];

const palette = [
  { hex: '#0653C9', name: 'Brand blue', use: 'Anything you can act on' },
  { hex: '#0B1220', name: 'Ink', use: 'Text and the dark band' },
  { hex: '#12B76A', name: 'Online', use: 'Saved and synced' },
  { hex: '#F79009', name: 'Offline', use: 'Kept on this device' },
];

type Pair = { title: string; before: Shot; after: Shot; changes: string[]; crop?: string };
const pairs: Pair[] = [
  {
    title: 'Landing page',
    before: { src: beforeLanding, alt: 'Original UpTime landing page: a blue hero card with the headline Keep Your Equipments Running Anytime, Anywhere, a technician photo, six feature cards and an About Us section', width: 1206, height: 2195 },
    after: { src: afterLanding, alt: 'Redesigned UpTime landing page: the headline Keep every machine running, even offline, a manager dashboard and a technician phone working offline, a features grid, a dark band on offline sync and a closing call to action', width: 1101, height: 4800 },
    changes: [
      'The old hero described the product. The new one shows it: a manager dashboard and a technician’s phone, offline, in the first screen.',
      'One promise up front, works offline, instead of a list of benefits.',
      'Six equal cards became a grid where each feature shows a small piece of the real product.',
      'The page now ends on one call to action, not a long contact block.',
    ],
    crop: 'aspect-[16/11]',
  },
  {
    title: 'Sign up',
    before: { src: beforeSignup, alt: 'Original sign-up screen: a blue panel with a placeholder testimonial and a form for email, company name, phone number and password', width: 1512, height: 890 },
    after: { src: afterSignup, alt: 'Redesigned sign-up screen: a form with a work email error, focus state and password strength, next to a dark panel showing an offline checklist that is saved on the device', width: 1440, height: 900 },
    changes: [
      'The side panel used a placeholder testimonial. It now shows the product doing its one job: a checklist that keeps saving with no signal.',
      'Real field states are designed in: an inline error, focus and password strength.',
      'Work email, company and phone stay, because teams join by company.',
    ],
  },
  {
    title: 'Onboarding',
    before: { src: beforeOnboarding, alt: 'Original onboarding: a pop-up over a blurred sign-up form asking How did you hear about us? with a row of chips and a Next button', width: 1512, height: 890 },
    after: { src: afterOnboarding, alt: 'Redesigned onboarding: a full page with a five-step list on the left, the question What would you like to manage? with selected chips, and Back and Continue at the bottom', width: 1440, height: 900 },
    changes: [
      'Seven pop-ups over a blurred form became five full steps, with a step list so people always know how far they are.',
      'Every original question is kept, grouped as about you, goals, priorities, team and workspace.',
      'The last step previews the workspace’s web address as you type its name.',
    ],
  },
];

const tourSteps: { key: keyof TourState; text: string }[] = [
  { key: 'wentOffline', text: 'Turn the signal off (top right of the app)' },
  { key: 'workedOffline', text: 'Keep working: tick a step or resolve an issue' },
  { key: 'synced', text: 'Turn the signal back on and watch it sync' },
];

const UptimeCaseStudy = () => {
  const { t } = useTranslation();
  const demo = useRef<DemoHandle>(null);
  const demoSection = useRef<HTMLElement>(null);
  const [tour, setTour] = useState<TourState>({ wentOffline: false, workedOffline: false, synced: false });
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [viewerImages, setViewerImages] = useState<{ src: string; alt: string }[]>(slides);
  const openViewer = (images: { src: string; alt: string }[], i: number) => { setViewerImages(images); setViewerIndex(i); setViewerOpen(true); };
  const onTour = useCallback((s: TourState) => setTour(s), []);

  const showInDemo = (go: DemoGo) => {
    demo.current?.go(go);
    demoSection.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tourDone = tour.wentOffline && tour.workedOffline && tour.synced;

  return (
    <>
      <Navigation />
      <PageSEO
        title="UpTime CMMS: offline-first maintenance app, a case study by Qomardeen Tijani"
        description="How I designed UpTime, a maintenance web app for oil and gas field teams that keeps working when the signal drops. With a live demo you can try."
        path="/projects/uptime"
      />
      <PageTransition>
        <div className="min-h-screen">
          <ReadingProgress />
          <FloatingBackButton />

          <main className="pt-14">
            <CaseStudyHeader
              badge="Product design case study"
              title="UpTime CMMS"
              lead="A maintenance app for oil and gas field teams that keeps working when the signal drops. You can try it below, and see how I redesigned its landing page and onboarding a year on."
              facts={[
                { label: t('caseStudy.role'), value: 'Product Designer (contract), UpTime HQ' },
                { label: t('caseStudy.timeline'), value: 'Aug 2025 – Jan 2026' },
                { label: 'Team', value: 'Agile, with product managers and engineers' },
                { label: t('caseStudy.platform'), value: 'Web app (B2B SaaS)' },
              ]}
              liveUrl="https://www.behance.net/gallery/239892845/UpTime"
              extra={
                <a href="#demo" className="btn-primary">
                  Try the live demo <ArrowDown className="w-4 h-4" />
                </a>
              }
            />

            {/* Cover: the redesigned landing page, desktop and phone */}
            <section aria-label="The redesigned UpTime landing page" className="pb-12 md:pb-16">
              <div className="container-custom">
                <ScrollReveal>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => openViewer([pairs[0].after], 0)}
                      className="block w-full overflow-hidden rounded-2xl md:rounded-3xl border border-border bg-[#F7F9FC] shadow-[0_30px_80px_-30px_rgba(6,83,201,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      aria-label="Open the redesigned landing page full screen"
                    >
                      <div className="flex items-center gap-1.5 border-b border-slate-200 bg-white px-4 py-2.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                        <span className="mx-auto rounded-md bg-slate-100 px-10 py-0.5 text-[11px] text-slate-600">uptime.app</span>
                      </div>
                      <div className="relative aspect-[4/3] sm:aspect-[16/9] overflow-hidden">
                        <img src={afterLanding} alt={pairs[0].after.alt} width={1101} height={4800} className="absolute inset-0 h-full w-full object-cover object-top" />
                      </div>
                    </button>
                    <img
                      src={afterLandingMobile}
                      alt="The redesigned landing page on a phone"
                      width={390}
                      height={1195}
                      loading="lazy"
                      className="pointer-events-none absolute -bottom-8 right-4 md:right-10 hidden sm:block w-[22%] max-w-[220px] rounded-[28px] border-[6px] border-[#0B1220] bg-white shadow-2xl"
                      style={{ aspectRatio: '390 / 800', objectFit: 'cover', objectPosition: 'top' }}
                    />
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* In one minute */}
            <section aria-labelledby="ut-summary" className="pb-12 md:pb-16">
              <div className="container-custom">
                <h2 id="ut-summary" className="sr-only">The case study in one minute</h2>
                <div className="grid md:grid-cols-3 gap-x-10 gap-y-8">
                  {summary.map((s, i) => (
                    <ScrollReveal key={s.k} delay={i * 0.08}>
                      <div className="border-t-2 border-primary pt-4">
                        <h3 className="t-h3">{s.k}</h3>
                        <p className="mt-2 text-muted-foreground leading-relaxed">{s.v}</p>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            </section>

            {/* The demo */}
            <section id="demo" ref={demoSection} aria-labelledby="ut-demo" className="scroll-mt-20 section-padding bg-muted/30">
              <div className="container-custom">
                <ScrollReveal>
                  <div className="grid lg:grid-cols-[minmax(0,1fr)_auto] gap-6 lg:items-end mb-8">
                    <div className="max-w-2xl">
                      <p className="text-sm font-medium text-primary">Live demo</p>
                      <h2 id="ut-demo" className="t-h2 mt-2 !text-2xl md:!text-4xl">Lose the signal. Keep working.</h2>
                      <p className="mt-3 text-muted-foreground leading-relaxed">
                        A working slice of the screens I designed, rebuilt in code with sample data. Try the one thing UpTime had to get right.
                      </p>
                    </div>
                    <ol className="grid gap-2 text-sm" aria-label="Try this">
                      {tourSteps.map((s, i) => (
                        <li key={s.key} className="flex items-center gap-3">
                          <span
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors ${tour[s.key] ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground'}`}
                            aria-hidden="true"
                          >
                            {tour[s.key] ? <Check className="h-3.5 w-3.5" /> : i + 1}
                          </span>
                          <span className={tour[s.key] ? 'text-muted-foreground line-through' : ''}>{s.text}</span>
                          <span className="sr-only">{tour[s.key] ? '(done)' : ''}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </ScrollReveal>

                <UptimeDemo ref={demo} onTour={onTour} />

                <p aria-live="polite" className="mt-4 min-h-[1.5rem] text-sm text-muted-foreground">
                  {tourDone && 'That is the core of UpTime: the work never waits for the signal, and nothing done offline is lost.'}
                </p>
              </div>
            </section>

            {/* Who it's for */}
            <section aria-labelledby="ut-who" className="section-padding">
              <div className="container-custom grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16">
                <ScrollReveal>
                  <p className="text-sm font-medium text-primary">Who it is for</p>
                  <h2 id="ut-who" className="t-h2 mt-2 !text-2xl md:!text-3xl">Designing for one bar of signal</h2>
                  <p className="mt-4 text-muted-foreground leading-relaxed">
                    Tunde is the persona we designed around. He maintains pumps and compressors at remote oilfield sites where the network comes and goes.
                    He already had a system: a notebook, his phone camera and WhatsApp. The app had to be simpler than that, or he would not use it.
                  </p>
                </ScrollReveal>
                <dl className="grid sm:grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
                  {tunde.map((q, i) => (
                    // one <div> per term and answer, straight inside the <dl>, so screen readers read them as pairs
                    <ScrollReveal key={q.k} delay={i * 0.06} className="h-full bg-background p-5 md:p-6">
                      <dt className="text-xs font-semibold uppercase tracking-wider text-primary">{q.k}</dt>
                      <dd className="mt-2 text-lg leading-snug">{q.v}</dd>
                    </ScrollReveal>
                  ))}
                </dl>
              </div>
            </section>

            {/* Decisions */}
            <section aria-labelledby="ut-decisions" className="section-padding bg-muted/30">
              <div className="container-custom">
                <ScrollReveal>
                  <div className="max-w-2xl mb-10">
                    <p className="text-sm font-medium text-primary">Key decisions</p>
                    <h2 id="ut-decisions" className="t-h2 mt-2 !text-2xl md:!text-3xl">From frustration to feature</h2>
                    <p className="mt-3 text-muted-foreground">Each decision answers something field teams struggled with. Each one is in the demo, one click away.</p>
                  </div>
                </ScrollReveal>
                <ol className="divide-y divide-border border-y border-border">
                  {decisions.map((d, i) => (
                    <li key={d.title}>
                      <ScrollReveal delay={i * 0.04}>
                        <div className="grid md:grid-cols-[3rem_minmax(0,4fr)_minmax(0,7fr)_auto] gap-x-6 gap-y-3 py-7 md:items-start">
                          <span className="font-mono text-sm text-primary tabular-nums pt-1">{String(i + 1).padStart(2, '0')}</span>
                          <div>
                            <p className="text-sm text-muted-foreground">Pain point: {d.pain}</p>
                            <h3 className="t-h3 mt-1 flex items-center gap-2"><d.Icon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />{d.title}</h3>
                          </div>
                          <p className="text-muted-foreground leading-relaxed">{d.body}</p>
                          <button type="button" onClick={() => showInDemo(d.go)} className="btn-outline justify-self-start whitespace-nowrap">
                            {d.cta} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                          </button>
                        </div>
                      </ScrollReveal>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* The 2026 redesign */}
            <section aria-labelledby="ut-redesign" className="section-padding">
              <div className="container-custom">
                <ScrollReveal>
                  <div className="max-w-2xl mb-10 md:mb-14">
                    <p className="text-sm font-medium text-primary">A year on</p>
                    <h2 id="ut-redesign" className="t-h2 mt-2 !text-2xl md:!text-3xl">Redesigning the front door</h2>
                    <p className="mt-3 text-muted-foreground leading-relaxed">
                      The app’s core held up. The landing page and onboarding I designed in 2025 did not: they told people about UpTime instead of showing it,
                      and sign-up asked seven questions in pop-ups. So I redesigned both, as my own follow-up after the contract ended. Switch between before and after.
                    </p>
                  </div>
                </ScrollReveal>
                <div className="grid gap-16 md:gap-20">
                  {pairs.map(p => (
                    <ScrollReveal key={p.title}>
                      <BeforeAfter
                        title={p.title}
                        before={p.before}
                        after={p.after}
                        changes={p.changes}
                        crop={p.crop}
                        onOpen={which => openViewer([p.before, p.after].map(x => ({ src: x.src, alt: x.alt })), which === 'before' ? 0 : 1)}
                      />
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            </section>

            {/* My role and the process */}
            <section aria-labelledby="ut-process" className="section-padding">
              <div className="container-custom">
                <ScrollReveal>
                  <div className="max-w-2xl mb-10">
                    <p className="text-sm font-medium text-primary">My role</p>
                    <h2 id="ut-process" className="t-h2 mt-2 !text-2xl md:!text-3xl">From research to developer handoff</h2>
                    <p className="mt-3 text-muted-foreground leading-relaxed">
                      I was the product designer on a contract with UpTime HQ, working with product managers and engineers in an Agile team.
                      I took the product from research and wireframes to Figma prototypes and handoff. Beyond the core app, I designed sign-in, payments, support and the marketing landing page.
                    </p>
                  </div>
                </ScrollReveal>
                <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
                  {phases.map((p, i) => (
                    <li key={p.n}>
                      <ScrollReveal delay={i * 0.06}>
                        <div className="border-t border-border py-5">
                          <span className="font-mono text-sm text-primary">{p.n}</span>
                          <h3 className="t-h3 mt-2">{p.t}</h3>
                          <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{p.d}</p>
                        </div>
                      </ScrollReveal>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* Brand and system */}
            <section aria-labelledby="ut-brand" className="section-padding bg-muted/30">
              <div className="container-custom grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16 lg:items-center">
                <ScrollReveal>
                  <p className="text-sm font-medium text-primary">Brand and system</p>
                  <h2 id="ut-brand" className="t-h2 mt-2 !text-2xl md:!text-3xl">Calm by default, loud only when it matters</h2>
                  <p className="mt-3 text-muted-foreground leading-relaxed">
                    In the redesign I kept UpTime’s blue for anything you can act on and let everything else go quiet. The only loud colours left are the signal states, green for synced and amber for saved on the device, so a technician can read the state of their work at a glance. Inter replaced Roboto for a tighter, more modern product feel.
                  </p>
                </ScrollReveal>
                <ScrollReveal delay={0.08}>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {palette.map(c => (
                      <div key={c.hex} className="overflow-hidden rounded-xl border border-border bg-card">
                        <div className="h-20 sm:h-24" style={{ background: c.hex }} />
                        <div className="p-3">
                          <p className="text-sm font-medium">{c.name}</p>
                          <p className="font-mono text-xs text-muted-foreground">{c.hex}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{c.use}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-4 rounded-xl border border-border bg-card p-4" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
                    <div>
                      <p className="text-5xl font-bold leading-none">Aa</p>
                      <p className="mt-2 text-sm text-muted-foreground">Inter, 400 · 500 · 600 · 700</p>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2" aria-hidden="true">
                      <span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ color: '#B42318', background: '#FEE4E2' }}>Critical</span>
                      <span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ color: '#B54708', background: '#FEF0C7' }}>Offline</span>
                      <span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ color: '#067647', background: '#DCFAE6' }}>Synced</span>
                      <span className="rounded-lg px-3 py-1 text-xs font-medium text-white" style={{ background: '#0653C9' }}>Resolve</span>
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            {/* Result */}
            <section aria-labelledby="ut-result" className="section-padding">
              <div className="container-custom">
                <ScrollReveal>
                  <div className="max-w-3xl">
                    <p className="text-sm font-medium text-primary">The result</p>
                    <h2 id="ut-result" className="t-h2 mt-2 !text-2xl md:!text-3xl">Engineers said they would use it</h2>
                    <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                      During design and development we ran a demo with about five senior engineers. Their feedback was encouraging, and some of them said they would use the product once it launched.
                    </p>
                  </div>
                </ScrollReveal>
              </div>
            </section>

            <CaseStudyFrames
              title="The case study slides"
              blurb="The full case study, redesigned in the same style as the product. Tap any slide to see it full screen."
              frames={slides}
              onOpen={i => openViewer(slides, i)}
            />

            <CaseStudyEnd next={{ title: 'WalPay', route: '/projects/walpay', blurb: 'Digital wallet and currency exchange, with trust-building mobile flows.' }} />
          </main>

          <Footer />

          <ImageViewer images={viewerImages} currentIndex={viewerIndex} isOpen={viewerOpen} onClose={() => setViewerOpen(false)} onNavigate={setViewerIndex} />
        </div>
      </PageTransition>
    </>
  );
};

export default UptimeCaseStudy;
