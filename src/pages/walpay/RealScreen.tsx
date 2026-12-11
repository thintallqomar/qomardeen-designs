import type { Screen } from './edges';

/** Status bar height in a 780 px wide export: it stays put while a long screen scrolls. */
const STATUS = 96;

/** How much of a long screen's bottom stays put while it scrolls: the tab bar or the main button, with the home indicator. */
const PINNED_BOTTOM: Record<string, number> = {
  'a-core-01-wallet': 230,
  'a-core-02-active-dasboard': 215,
  'f-send-04-send-money-4': 250,
  'f-send-09-send-money-8': 330,
  'g-send-edge-06-send-money-4-rate-changed': 300,
};

/** A strip cut from the same image, held at the top or bottom of the phone like the real status bar and tab bar. */
const Pin = ({ src, h, at }: { src: string; h: number; at: 'top' | 'bottom' }) => (
  <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 z-10 ${at === 'top' ? 'top-0' : 'bottom-0'}`}
    style={{ aspectRatio: `780 / ${h}`, backgroundImage: `url(${src})`, backgroundSize: '100% auto', backgroundPosition: at, backgroundRepeat: 'no-repeat' }} />
);

/** One exported Figma screen inside the phone, shown whole: short screens sit centred, long ones scroll under a fixed status bar and tab bar. */
const RealScreen = ({ screen, alt, eager = false }: { screen: Screen; alt: string; eager?: boolean }) => {
  const loading = eager ? 'eager' : 'lazy';
  if (screen.h > 1700) {
    const bottom = PINNED_BOTTOM[screen.name];
    return (
      <div className="absolute inset-0">
        <div className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <img src={screen.src} alt={alt} draggable={false} loading={loading} decoding="async" className="block h-auto w-full select-none" />
        </div>
        <Pin src={screen.src} h={STATUS} at="top" />
        {bottom && <Pin src={screen.src} h={bottom} at="bottom" />}
      </div>
    );
  }
  if (screen.h < 1680) {
    return <img src={screen.src} alt={alt} draggable={false} loading={loading} decoding="async" className="absolute left-0 top-1/2 w-full -translate-y-1/2 select-none" />;
  }
  return <img src={screen.src} alt={alt} draggable={false} loading={loading} decoding="async" className="absolute inset-0 h-full w-full select-none object-cover object-top" />;
};

export default RealScreen;
