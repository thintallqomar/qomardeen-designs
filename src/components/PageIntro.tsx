import type { ReactNode } from 'react';
import ScrollReveal from './ScrollReveal';

/**
 * The one way every main page opens (About, Projects, Contact, Explore): a big lowercase word with a brand-coloured
 * full stop, then one line of context. Same size, colour, spacing and alignment everywhere.
 */
const PageIntro = ({ word, lead, action, above, className = 'mb-10 md:mb-14', stacked = false }: {
  word: string; lead?: ReactNode; action?: ReactNode; above?: ReactNode; className?: string;
  /** Put the action under the line of context (for a narrower column, e.g. About with its photo beside it). */
  stacked?: boolean;
}) => (
  <ScrollReveal>
    <header className={className}>
      {above}
      <h1 className="t-display">
        {word.toLocaleLowerCase()}<span className="text-primary">.</span>
      </h1>
      {(lead || action) && (
        <div className={`mt-5 md:mt-6 grid gap-5 ${stacked ? '' : 'md:grid-cols-[minmax(0,1fr)_auto] items-end'}`}>
          {lead && <p className="t-lead max-w-2xl">{lead}</p>}
          {action && <div className={`justify-self-start ${stacked ? '' : 'md:justify-self-end'}`}>{action}</div>}
        </div>
      )}
    </header>
  </ScrollReveal>
);

export default PageIntro;
