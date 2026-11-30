import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import ScrollReveal from '@/components/ScrollReveal';
import { FrontierDusk, MoonlitField, CityNight } from '@/components/FooterScenes';
import { GAMES, GamingIcon, isGamingFact, mediaFor, type Game } from './factMedia';

const SCENES = { moonlit: MoonlitField, frontier: FrontierDusk, city: CityNight } as const;

/**
 * The folder tab: drawn with the card's own fill and border colours. Its outline runs down the slope and
 * joins the body's top border, and it covers that border underneath, so the two read as one folder.
 */
const FactTab = ({ children }: { children: React.ReactNode }) => (
  <span className="fact-tab" aria-hidden="true">
    <svg className="fact-tab-shape" viewBox="0 0 88 25" preserveAspectRatio="none" focusable="false">
      <path d="M0 25 V12 Q0 0.5 12 0.5 H62 Q65.5 0.5 67.6 3.2 L83.4 22.6 Q85.4 24.5 88 24.5 V25 Z" fill="hsl(var(--card))" />
      <path d="M0 25 V12 Q0 0.5 12 0.5 H62 Q65.5 0.5 67.6 3.2 L83.4 22.6 Q85.4 24.5 88 24.5 V25 Z" fill="hsl(var(--foreground))" fillOpacity="0.04" />
      <path d="M0.5 25 V12 Q0.5 0.5 12 0.5 H62 Q65.5 0.5 67.6 3.2 L83.4 22.6 Q85.4 24.5 88 24.5" fill="none" stroke="hsl(var(--border))" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
    {children}
  </span>
);

/** One folder-shaped card: a tab, a picture, and the fact underneath. */
const FactCard = ({ fact }: { fact: string }) => {
  const m = mediaFor(fact);
  return (
    <li className="fact-file">
      <FactTab><m.Icon className="h-3.5 w-3.5" strokeWidth={2} /></FactTab>
      <div className="fact-body flex h-full flex-col">
        <div className="fact-pic">
          {m.photo ? (
            <img src={m.photo} alt={m.alt ?? ''} loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: m.pos ?? '50% 50%' }} />
          ) : (
            <div aria-hidden="true" className="h-full w-full"><m.Art /></div>
          )}
        </div>
        <p className="relative flex-1 px-5 pb-5 text-[15px] leading-relaxed text-foreground/90">{fact}</p>
        {m.photo && m.credit && <p className="px-5 pb-3 -mt-2 text-[11px] text-muted-foreground">{m.credit}</p>}
      </div>
    </li>
  );
};

/**
 * A silent gameplay loop that only downloads and plays while it is on screen (and the tab is visible).
 * With reduced motion it stays on its first frame (the poster).
 */
const GameLoop = ({ src, poster }: { src: string; poster?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    let visible = false;
    const sync = () => {
      if (visible && document.visibilityState === 'visible') v.play().catch(() => { /* autoplay refused: poster stays */ });
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting && e.intersectionRatio > 0.5; sync(); }, { threshold: [0, 0.5, 1] });
    io.observe(v);
    document.addEventListener('visibilitychange', sync);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [reduce]);
  return (
    <video
      ref={ref}
      src={reduce ? undefined : src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      className="h-full w-full object-cover"
    />
  );
};

/** The "Now playing" bars only animate while they are on screen. */
const NowPlaying = ({ label }: { label: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className="now-playing" data-playing={on || undefined}>
      <span className="now-playing-bars" aria-hidden="true"><i /><i /><i /></span>
      {label}
    </span>
  );
};

const GameTile = ({ g }: { g: Game }) => {
  const { t } = useTranslation();
  const Scene = SCENES[g.scene];
  return (
    <li className="game-tile">
      <div className="absolute inset-0" aria-hidden="true">
        {g.video ? <GameLoop src={g.video} poster={g.shot} />
          : g.shot ? <img src={g.shot} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          : <Scene par={g.par} />}
      </div>
      <span className="game-chip">PS5</span>
      <div className="game-cap">
        <p className="font-semibold leading-tight text-white">{g.title}</p>
        <p className="mt-1 text-xs text-white/75">{t(g.genreKey)}</p>
      </div>
    </li>
  );
};

/**
 * "Random facts" on the About page: case-file cards for the personal facts and one wide shelf for the PS5.
 * Facts come from the About text (built-in or edited in Admin); a fact about the console is shown as the shelf.
 */
const RandomFacts = ({ title, facts }: { title: string; facts: string[] }) => {
  const { t } = useTranslation();
  const cards = facts.filter(f => !isGamingFact(f)).slice(0, 3);
  return (
    <section aria-labelledby="random-facts" className="mt-16">
      <ScrollReveal>
        <h2 id="random-facts" className="t-h2">{title}</h2>
        <p className="mt-2 text-muted-foreground">{t('aboutIntro.factsSub')}</p>
      </ScrollReveal>

      <ScrollReveal delay={0.05}>
        <ul className="mt-8 grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(f => <FactCard key={f} fact={f} />)}

          <li className="fact-file sm:col-span-2 lg:col-span-3">
            <FactTab><GamingIcon className="h-3.5 w-3.5" strokeWidth={2} /></FactTab>
            <div className="fact-body min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-5 pb-4">
                <h3 className="flex items-center gap-3 text-base font-semibold">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
                    <GamingIcon className="h-[18px] w-[18px]" />
                  </span>
                  {t('aboutIntro.gamesTitle')}
                </h3>
                <NowPlaying label={t('aboutIntro.nowPlaying')} />
              </div>
              <ul className="game-shelf" aria-label={t('aboutIntro.gamesTitle')}>
                {GAMES.map(g => <GameTile key={g.id} g={g} />)}
              </ul>
            </div>
          </li>
        </ul>
      </ScrollReveal>
    </section>
  );
};

export default RandomFacts;
