import { useId, useState } from 'react';
import { Maximize2 } from 'lucide-react';

/*
 * One before/after pair from the UpTime redesign: a two-option switch over a framed
 * screen, plus the short list of what changed. Tapping the screen opens it full size.
 */

export type Shot = { src: string; alt: string; width: number; height: number };

const BeforeAfter = ({
  title, before, after, changes, crop = 'aspect-[16/10]', onOpen,
}: {
  title: string;
  before: Shot;
  after: Shot;
  changes: string[];
  /** Tailwind aspect class for the visible window. Tall pages are cropped from the top. */
  crop?: string;
  onOpen: (which: 'before' | 'after') => void;
}) => {
  const [which, setWhich] = useState<'before' | 'after'>('after');
  const id = useId();
  const shot = which === 'after' ? after : before;

  return (
    <div className="grid lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-6 lg:gap-10 lg:items-start">
      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="t-h3" id={`${id}-title`}>{title}</h3>
          <div role="radiogroup" aria-labelledby={`${id}-title`} className="inline-flex rounded-full border border-border bg-card p-1 text-sm">
            {(['before', 'after'] as const).map(k => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={which === k}
                onClick={() => setWhich(k)}
                className={`rounded-full px-3.5 py-1.5 font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  which === k ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpen(which)}
          className="group relative block w-full overflow-hidden rounded-2xl border border-border bg-[#F7F9FC] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={`Open the ${which} ${title.toLowerCase()} full screen`}
        >
          <div className="flex items-center gap-1.5 border-b border-slate-200 bg-white px-3 py-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
            <span className={`ml-3 rounded-full px-2 py-0.5 text-[11px] font-medium ${which === 'after' ? 'bg-[#EEF4FF] text-[#0653C9]' : 'bg-slate-100 text-slate-500'}`}>
              {which === 'after' ? 'Redesign, 2026' : 'Original'}
            </span>
          </div>
          <div className={`relative ${crop} overflow-hidden`}>
            <img
              key={shot.src}
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-top animate-in fade-in duration-300 motion-reduce:animate-none"
            />
          </div>
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" /> Full screen
          </span>
        </button>
      </div>

      <div className="lg:pt-12">
        <p className="text-sm font-medium text-primary">What changed</p>
        <ul className="mt-3 space-y-3">
          {changes.map(c => (
            <li key={c} className="flex gap-3 text-muted-foreground leading-relaxed">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default BeforeAfter;
