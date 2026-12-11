import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import ImageViewer from '@/components/ImageViewer';
import { BODY, DISPLAY, W } from './data';
import { EDGE_GROUPS, type Screen } from './edges';
import { CountUp, EASE, Eyebrow, Phone, fitPhone } from './ui';

/** One exported Figma screen inside the phone, shown whole: short screens sit centred, long ones scroll. */
const RealScreen = ({ screen, alt }: { screen: Screen; alt: string }) => {
  if (screen.h > 1700) {
    return (
      <div className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <img src={screen.src} alt={alt} draggable={false} decoding="async" className="block h-auto w-full select-none" />
      </div>
    );
  }
  if (screen.h < 1680) {
    return <img src={screen.src} alt={alt} draggable={false} decoding="async" className="absolute left-0 top-1/2 w-full -translate-y-1/2 select-none" />;
  }
  return <img src={screen.src} alt={alt} draggable={false} decoding="async" className="absolute inset-0 h-full w-full select-none object-cover object-top" />;
};

const Arrow = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dir === 'left' ? <path d="M12.5 4.5 7 10l5.5 5.5" /> : <path d="M7.5 4.5 13 10l-5.5 5.5" />}
  </svg>
);

/** The 42 states added to the Figma file, each shown next to the original screen it grew from. */
const EdgeCases = () => {
  const reduce = useReducedMotion();
  const [g, setG] = useState(0);
  const [i, setI] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const group = EDGE_GROUPS[g];
  const cur = group.cases[i];
  const total = EDGE_GROUPS.reduce((s, x) => s + x.cases.length, 0);
  const pick = (n: number) => setI((n + group.cases.length) % group.cases.length);

  const edgeW = fitPhone(330, 48, 300);
  const origW = fitPhone(236, 34, 470);

  return (
    <section id="edge-cases" className="relative scroll-mt-16 overflow-hidden py-24 lg:py-36" style={{ background: W.night, color: W.nightText, fontFamily: BODY }}>
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 bottom-0 h-[44rem] w-[44rem]" style={{ background: 'radial-gradient(closest-side, rgba(12,202,152,.16), transparent)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-20 h-[40rem] w-[40rem]" style={{ background: 'radial-gradient(closest-side, rgba(94,54,106,.45), transparent)' }} />
      <div className="container-custom relative">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end">
          <div>
            <Eyebrow color={W.mint}>Going back for the missing states</Eyebrow>
            <p className="mt-6 text-[clamp(7rem,16vw,14rem)] font-bold leading-[0.85] tracking-[-0.07em]" style={{ fontFamily: DISPLAY, color: W.mint }}>
              <CountUp to={total} />
            </p>
            <p className="mt-2 text-xl font-semibold" style={{ fontFamily: DISPLAY }}>screens for when things go wrong</p>
          </div>
          <p className="max-w-xl text-lg leading-relaxed" style={{ color: W.nightMuted }}>
            The original file covered the happy path well. In December 2026, after the contract, I went back through it for the moments when things go wrong. With Claude, I added {total} error, empty and edge screens, built from the same components. Pick a moment below: on the left is the screen from the original file, on the right is what the app shows when that moment goes wrong.
          </p>
        </div>

        <div role="tablist" aria-label="Groups of edge cases" className="-mx-4 mt-16 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:px-0">
          {EDGE_GROUPS.map((x, n) => {
            const on = n === g;
            return (
              <button key={x.group} type="button" role="tab" aria-selected={on} onClick={() => { setG(n); setI(0); }}
                className="flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2"
                style={{ borderColor: on ? W.mint : W.nightLine, background: on ? W.mint : 'transparent', color: on ? W.night : W.nightText, ['--tw-ring-color' as string]: W.mint }}>
                {x.group}
                <span className="tabular-nums" style={{ color: on ? W.night : W.mint, opacity: on ? 0.7 : 1 }}>{x.cases.length}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-5 max-w-2xl text-base" style={{ color: W.nightMuted }}>{group.blurb}</p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          {/* The two phones */}
          <div className="lg:order-2">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-end justify-center gap-[5%]">
                {cur.original && (
                  <div className="flex flex-col items-center gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: W.nightMuted }}>Original screen</span>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div key={cur.original.name} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 0.6 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                        <Phone width={origW} tone="dark"><RealScreen screen={cur.original} alt={`The original screen before ${cur.title.toLowerCase()}`} /></Phone>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}
                <div className="flex flex-col items-center gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: W.mint }}>When it goes wrong</span>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.button key={cur.edge.name} type="button" onClick={() => setViewerOpen(true)} aria-label={`${cur.title}: open full screen`}
                      className="block rounded-[2.4rem] focus:outline-none focus-visible:ring-2" style={{ ['--tw-ring-color' as string]: W.mint }}
                      initial={reduce ? false : { opacity: 0, y: 26, rotate: 1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -14 }}
                      transition={{ duration: 0.45, ease: EASE }}>
                      <Phone width={edgeW} tone="dark"><RealScreen screen={cur.edge} alt={`${cur.title}: ${cur.note}`} /></Phone>
                    </motion.button>
                  </AnimatePresence>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-center gap-4">
                <button type="button" onClick={() => pick(i - 1)} aria-label="Previous edge case"
                  className="flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:bg-white/5 focus:outline-none focus-visible:ring-2" style={{ borderColor: W.nightLine, ['--tw-ring-color' as string]: W.mint }}>
                  <Arrow dir="left" />
                </button>
                <span className="min-w-[4.5rem] text-center text-sm tabular-nums" style={{ color: W.nightMuted }} aria-live="polite">{i + 1} of {group.cases.length}</span>
                <button type="button" onClick={() => pick(i + 1)} aria-label="Next edge case"
                  className="flex h-11 w-11 items-center justify-center rounded-full border transition-colors hover:bg-white/5 focus:outline-none focus-visible:ring-2" style={{ borderColor: W.nightLine, ['--tw-ring-color' as string]: W.mint }}>
                  <Arrow dir="right" />
                </button>
              </div>

              {/* On phones the note sits under the screens */}
              <div className="mx-auto mt-6 max-w-md text-center lg:hidden">
                <p className="text-lg font-semibold" style={{ fontFamily: DISPLAY }}>{cur.title}</p>
                <p className="mt-2 leading-relaxed" style={{ color: W.nightMuted }}>{cur.note}</p>
              </div>
            </div>
          </div>

          {/* The list of moments */}
          <ol className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:order-1 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:px-0">
            {group.cases.map((x, n) => {
              const on = n === i;
              return (
                <li key={x.edge.name} className="shrink-0">
                  <button type="button" onClick={() => setI(n)} aria-current={on ? 'true' : undefined}
                    className="group flex w-full items-start gap-4 rounded-2xl px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 lg:px-5 lg:py-4"
                    style={{ background: on ? W.night2 : 'transparent', boxShadow: on ? `inset 3px 0 0 ${W.mint}` : undefined, ['--tw-ring-color' as string]: W.mint }}>
                    <span className="hidden pt-0.5 text-sm font-semibold tabular-nums lg:block" style={{ fontFamily: DISPLAY, color: on ? W.mint : W.nightMuted }}>{String(n + 1).padStart(2, '0')}</span>
                    <span className="min-w-0">
                      <span className="block whitespace-nowrap text-sm font-semibold lg:whitespace-normal lg:text-base" style={{ fontFamily: DISPLAY, color: on ? W.nightText : W.nightMuted }}>{x.title}</span>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.span key="note" className="hidden overflow-hidden lg:block" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                            <span className="block pt-2 leading-relaxed" style={{ color: W.nightMuted }}>{x.note}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <ImageViewer
        images={group.cases.map(x => ({ src: x.edge.src, alt: `${x.title}: ${x.note}` }))}
        currentIndex={i} isOpen={viewerOpen} onClose={() => setViewerOpen(false)} onNavigate={setI}
      />
    </section>
  );
};

export default EdgeCases;
