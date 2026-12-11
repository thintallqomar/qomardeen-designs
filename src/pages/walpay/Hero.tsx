import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ExternalLink } from 'lucide-react';
import RealScreen from './RealScreen';
import { screen } from './edges';
import { BODY, DISPLAY, FACTS, W } from './data';
import { Coin, EASE, Phone } from './ui';

/** Where the money starts and where it lands. Positions are in the map's own 600 × 560 box, not to scale. */
const CITIES = [
  { name: 'Toronto', x: 70, y: 150, code: 'CAD' as const, d: 'M70 150 C 120 330, 300 420, 380 452' },
  { name: 'New York', x: 140, y: 236, code: 'USD' as const, d: 'M140 236 C 200 380, 320 430, 380 452' },
  { name: 'London', x: 350, y: 92, code: 'GBP' as const, d: 'M350 92 C 470 210, 450 380, 380 452' },
];
const LAGOS = { x: 380, y: 452 };

const RouteMap = () => {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 600 560" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="wp-lagos" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={W.mint} stopOpacity="0.55" />
          <stop offset="100%" stopColor={W.mint} stopOpacity="0" />
        </radialGradient>
      </defs>
      {CITIES.map((c, i) => (
        <g key={c.name}>
          <motion.path d={c.d} fill="none" stroke={W.plum} strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 0.4 + i * 0.2, ease: EASE }} />
          {!reduce && (
            <g>
              <circle r="15" fill={['#f04438', '#0aa87f', '#5e366a'][i]} />
              <text textAnchor="middle" dy="5" fontSize={c.code === 'CAD' ? 10 : 14} fontWeight="700" fill="#fff" style={{ fontFamily: DISPLAY }}>{c.code === 'CAD' ? 'C$' : c.code === 'USD' ? '$' : '£'}</text>
              <animateMotion dur={`${4.2 + i * 0.7}s`} begin={`${1.2 + i * 0.9}s`} repeatCount="indefinite" path={c.d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.45 0 0.2 1" />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur={`${4.2 + i * 0.7}s`} begin={`${1.2 + i * 0.9}s`} repeatCount="indefinite" />
            </g>
          )}
          <circle cx={c.x} cy={c.y} r="5" fill={W.plum} />
          <circle cx={c.x} cy={c.y} r="11" fill="none" stroke={W.plum} strokeOpacity="0.25" />
          <text x={c.x + (c.name === 'London' ? 16 : -16)} y={c.y + 4} textAnchor={c.name === 'London' ? 'start' : 'end'} fontSize="13" fontWeight="600" fill={W.title} style={{ fontFamily: BODY }}>{c.name}</text>
        </g>
      ))}
      <circle cx={LAGOS.x} cy={LAGOS.y} r="70" fill="url(#wp-lagos)">
        {!reduce && <animate attributeName="r" values="46;78;46" dur="3.2s" repeatCount="indefinite" />}
      </circle>
      <circle cx={LAGOS.x} cy={LAGOS.y} r="7" fill={W.mint} stroke="#fff" strokeWidth="3" />
      <text x={LAGOS.x + 18} y={LAGOS.y + 5} fontSize="13" fontWeight="700" fill={W.title} style={{ fontFamily: BODY }}>Lagos</text>
    </svg>
  );
};

const WALLET = screen('a-core-01-wallet');

const Hero = ({ behanceUrl }: { behanceUrl?: string }) => {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const phoneY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : -70]);
  const wordY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 110]);

  return (
    <section className="relative isolate overflow-hidden" style={{ background: W.paper, color: W.title, fontFamily: BODY }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div className="absolute -right-48 -top-40 h-[56rem] w-[56rem]" style={{ background: 'radial-gradient(closest-side, rgba(12,202,152,.20), transparent)', willChange: 'transform' }}
          animate={reduce ? undefined : { x: [0, -50, 0], y: [0, 40, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="absolute -left-64 top-1/3 h-[54rem] w-[54rem]" style={{ background: 'radial-gradient(closest-side, rgba(94,54,106,.16), transparent)', willChange: 'transform' }}
          animate={reduce ? undefined : { x: [0, 60, 0] }} transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }} />
        <div className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: `radial-gradient(${W.lilac} 1px, transparent 1px)`, backgroundSize: '28px 28px', maskImage: 'radial-gradient(ellipse at 70% 45%, black, transparent 70%)' }} />
      </div>

      <motion.p aria-hidden="true" style={{ y: wordY, fontFamily: DISPLAY, willChange: 'transform', WebkitTextStroke: `1px ${W.lilac}` }}
        className="pointer-events-none absolute -bottom-[0.2em] left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap text-[27vw] font-extrabold leading-none tracking-[-0.06em] text-transparent [mask-image:linear-gradient(to_bottom,black_30%,transparent_85%)]">
        walpay
      </motion.p>

      <div className="container-custom relative pb-24 pt-28 md:pt-32 lg:pb-32">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]">
          <div>
            <motion.p initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border bg-white/70 px-3 py-1 text-xs font-semibold backdrop-blur" style={{ borderColor: W.line, color: W.muted }}>
              <span className="h-2 w-2 rounded-full" style={{ background: W.mint }} aria-hidden="true" />
              Case study · fintech app, client work
            </motion.p>

            <h1 className="mt-6 text-[clamp(3rem,min(6.4vw,10svh),6.2rem)] font-bold leading-[0.95] tracking-[-0.05em]" style={{ fontFamily: DISPLAY }}>
              <motion.span className="block" initial={reduce ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: EASE }}>
                Pounds stay
              </motion.span>
              <motion.span className="relative inline-block" initial={reduce ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.22, ease: EASE }}>
                pounds.
                <motion.span aria-hidden="true" className="absolute -bottom-[0.02em] left-0 -z-10 h-[0.28em] w-full origin-left rounded-full" style={{ background: W.mint }}
                  initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 0.75, ease: EASE }} />
              </motion.span>
            </h1>
            <motion.p initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
              className="mt-5 text-[clamp(1.25rem,2vw,1.6rem)] font-semibold tracking-[-0.02em]" style={{ fontFamily: DISPLAY, color: W.plum }}>
              Until you choose to send them home.
            </motion.p>
            <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }}
              className="mt-6 max-w-xl text-lg leading-relaxed" style={{ color: W.body }}>
              People in the UK, US and Canada send money to family in Africa. WalPay keeps every currency they hold in one wallet, so they send it as it is or convert it when they decide. I designed the app and its website on contract.
            </motion.p>

            <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }} className="mt-9 flex flex-wrap gap-3">
              <a href="#try-walpay"
                className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                style={{ background: W.title, color: '#fff', boxShadow: '0 18px 40px -18px rgba(47,27,53,.8)', ['--tw-ring-color' as string]: W.plum }}>
                <ArrowDown className="h-4 w-4" aria-hidden="true" /> Send money on this page
              </a>
              {behanceUrl && (
                <a href={behanceUrl} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border bg-white/60 px-6 py-3.5 text-sm font-bold transition-colors hover:bg-white focus:outline-none focus-visible:ring-2"
                  style={{ borderColor: W.line, color: W.title, ['--tw-ring-color' as string]: W.plum }}>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" /> View on Behance
                </a>
              )}
            </motion.div>

            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {FACTS.map(([k, v], n) => (
                <motion.div key={k} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 + n * 0.06 }}
                  className="border-t pt-3" style={{ borderColor: W.line }}>
                  <dt className="text-xs font-semibold uppercase tracking-widest" style={{ color: W.mintText }}>{k}</dt>
                  <dd className="mt-1.5 text-sm font-medium leading-snug">{v}</dd>
                </motion.div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto h-[600px] w-full max-w-[600px] sm:h-[640px] lg:h-[min(720px,calc(100svh-8rem))] lg:min-h-[580px]"
            style={{ ['--hp' as string]: 'max(230px, min(300px, 64vw, calc((100svh - 180px) / 2.52)))' }}
            role="img" aria-label="Money leaves Toronto, New York and London as dollars and pounds and arrives in Lagos, while a WalPay wallet keeps each currency in its own balance.">
            <RouteMap />
            <div className="absolute left-1/2 top-1/2 -translate-x-[42%] -translate-y-1/2">
              <motion.div style={{ y: phoneY }}
                initial={reduce ? false : { opacity: 0, scale: 0.94, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: -3 }} transition={{ duration: 1.1, delay: 0.3, ease: EASE }}>
                <Phone width="var(--hp)" aspect={`780 / ${WALLET.h}`}>
                  <RealScreen eager screen={WALLET} alt="The WalPay Wallet screen from the Figma file: total balance, quick actions and a balance for each currency" />
                </Phone>
              </motion.div>
            </div>
            {(['GBP', 'NGN'] as const).map((code, i) => (
              <motion.div key={code} aria-hidden="true" className="absolute"
                style={{ left: i ? '6%' : '84%', top: i ? '78%' : '20%' }}
                animate={reduce ? undefined : { y: [0, -14, 0], rotate: [0, i ? -8 : 8, 0] }} transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}>
                <span className="block rounded-full p-1 shadow-xl" style={{ background: '#fff' }}><Coin code={code} size={i ? 46 : 54} /></span>
              </motion.div>
            ))}
            <p className="absolute bottom-0 right-0 text-xs" style={{ color: W.muted }}>The Wallet screen from the Figma file, unchanged</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
