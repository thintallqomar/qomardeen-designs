import type { Screen } from './edges';

/** One exported Figma screen inside the phone, shown whole: short screens sit centred, long ones scroll. */
const RealScreen = ({ screen, alt, eager = false }: { screen: Screen; alt: string; eager?: boolean }) => {
  if (screen.h > 1700) {
    return (
      <div className="absolute inset-0 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <img src={screen.src} alt={alt} draggable={false} loading={eager ? 'eager' : 'lazy'} decoding="async" className="block h-auto w-full select-none" />
      </div>
    );
  }
  if (screen.h < 1680) {
    return <img src={screen.src} alt={alt} draggable={false} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute left-0 top-1/2 w-full -translate-y-1/2 select-none" />;
  }
  return <img src={screen.src} alt={alt} draggable={false} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full select-none object-cover object-top" />;
};

export default RealScreen;
