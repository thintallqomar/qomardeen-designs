import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAboutContent } from '@/hooks/useAboutContent';
import ScrollReveal from './ScrollReveal';
import RollingNumber from './RollingNumber';
import PageIntro from './PageIntro';
import CVViewer from '@/components/CVViewer';
import { aboutPhotos } from '@/data/aboutPhotos';
import RandomFacts from '@/components/about/RandomFacts';
import SplitPortrait from '@/components/SplitPortrait';


/** Top of the About page: who you are in one breath, the designer/coder split, and a few true, human facts. */
const AboutIntro = () => {
  const { t } = useTranslation();
  const c = useAboutContent();
  const [cvOpen, setCvOpen] = useState(false);
  // The button opens the CV preview (Download is inside it). A label saved in Admin before this change
  // still says "Download Resume"; that old default is shown as "Preview CV" instead.
  const cvLabel = !c.cvLabel || c.cvLabel === t('about.resume') ? t('hire.previewCv') : c.cvLabel;
  const DESIGN_SHARE = c.designShare;
  const { designer, coder, facts } = c;

  return (
    <section className="pt-16 md:pt-24 pb-12 md:pb-16">
      <div className="container-custom">
        {/* Intro on the left, the portrait (the photo the Hire page used to show) on the right */}
        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,40.875rem)] gap-x-10 gap-y-2 lg:items-center mb-10 md:mb-14">
          <PageIntro
            word={c.word}
            lead={c.lead}
            action={
              <button type="button" onClick={() => setCvOpen(true)} aria-haspopup="dialog" className="btn-outline">
                <FileText className="w-4 h-4" aria-hidden="true" />
                {cvLabel}
              </button>
            }
            className="mb-0 md:mb-0"
            stacked
          />
          {/* the same photo and slot the Hire page used (Admin > Site > Hire image), now shown here */}
          <SplitPortrait slot="hire" />
        </div>

        {aboutPhotos.length > 0 && (
          <div className="-mx-4 px-4 flex gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0 md:grid md:grid-cols-4 md:overflow-visible">
            {aboutPhotos.slice(0, 4).map((p, i) => (
              <motion.img
                key={p.src}
                src={p.src}
                alt={p.alt}
                loading="lazy"
                initial={{ opacity: 0, y: 16, rotate: i % 2 ? 1.5 : -1.5 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                className="h-56 w-44 shrink-0 md:w-full rounded-2xl object-cover border border-border"
              />
            ))}
          </div>
        )}

        {/* Part designer / part coder */}
        <ScrollReveal delay={0.05}>
          <div className="mt-10 card-elegant p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="t-h2">
                {c.designerLabel} <span className="text-muted-foreground font-normal">/</span>{' '}
                <span className="font-mono text-primary">{c.coderLabel}</span>
              </h2>
              <span className="text-sm text-muted-foreground">
                {/* the two percentages roll up like an odometer; the words stay translated */}
                {t('aboutIntro.splitNote', { design: '\uE000', code: '\uE001' }).split(/(\uE000|\uE001)/).map((part, i) =>
                  part === '\uE000' ? <RollingNumber key={i} value={DESIGN_SHARE} />
                  : part === '\uE001' ? <RollingNumber key={i} value={100 - DESIGN_SHARE} />
                  : <span key={i}>{part}</span>,
                )}
              </span>
            </div>
            <div
              className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-secondary"
              role="img"
              aria-label={t('aboutIntro.splitNote', { design: DESIGN_SHARE, code: 100 - DESIGN_SHARE })}
            >
              <motion.span
                className="block h-full bg-foreground"
                initial={{ width: 0 }}
                whileInView={{ width: `${DESIGN_SHARE}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
              <span className="block h-full flex-1 bg-primary" />
            </div>
            <div className="mt-7 grid sm:grid-cols-2 gap-8">
              <ul className="space-y-2.5">
                {designer.map(item => (
                  <li key={item} className="flex gap-2.5 text-[15px]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />{item}</li>
                ))}
              </ul>
              <ul className="space-y-2.5 font-mono text-sm">
                {coder.map(item => (
                  <li key={item} className="flex gap-2.5"><span className="text-primary">›</span>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </ScrollReveal>

        <RandomFacts title={c.factsTitle} facts={facts} />
      </div>
      <CVViewer open={cvOpen} onClose={() => setCvOpen(false)} />
    </section>
  );
};

export default AboutIntro;
