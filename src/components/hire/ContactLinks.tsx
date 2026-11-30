import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy, Linkedin, Mail, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const EMAIL = 'qomardeentijani@gmail.com';
const PHONE = '+2348139469192';
const PHONE_SHOWN = '+234 813 946 9192';
const LINKEDIN_URL = 'https://linkedin.com/in/qomardeentijani';
const X_URL = 'https://x.com/the_Qomardeen';

const XIcon = ({ className = '' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

/** Copies text; falls back to a hidden textarea where the Clipboard API is unavailable (older browsers, http). */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/**
 * One contact line: the value stays a normal mailto/tel link, and a separate copy button sits beside it.
 * The button shows on hover and keyboard focus with a mouse, and is always visible on touch screens.
 */
const CopyRow = ({ icon, href, shown, copyValue, copyLabel }: {
  icon: React.ReactNode; href: string; shown: string; copyValue: string; copyLabel: string;
}) => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    const ok = await copyText(copyValue);
    if (ok) {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    }
    toast({ title: ok ? t('contactLinks.copied', { value: shown }) : t('contactLinks.copyFailed') });
  };

  return (
    <li className="copy-row group inline-flex items-center gap-1 rounded-full border border-border bg-background/60 ps-3 pe-1 py-1">
      <a href={href} className="inline-flex min-h-9 items-center gap-2 text-sm font-medium hover:text-primary transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="text-muted-foreground" aria-hidden="true">{icon}</span>
        <span dir="ltr">{shown}</span>
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copyLabel}
        title={copyLabel}
        className="copy-btn grid h-9 w-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {copied ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? t('contactLinks.copied', { value: shown }) : ''}</span>
    </li>
  );
};

/** Email, phone and socials, shown near the top of the Hire page. Same addresses as the footer. */
const ContactLinks = ({ className = '' }: { className?: string }) => {
  const { t } = useTranslation();
  return (
    <div className={className}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t('contactLinks.title')}</p>
      <ul className="flex flex-wrap items-center gap-2.5">
        <CopyRow icon={<Mail className="h-4 w-4" />} href={`mailto:${EMAIL}`} shown={EMAIL} copyValue={EMAIL} copyLabel={t('contactLinks.copyEmail')} />
        <CopyRow icon={<Phone className="h-4 w-4" />} href={`tel:${PHONE}`} shown={PHONE_SHOWN} copyValue={PHONE} copyLabel={t('contactLinks.copyPhone')} />
        <li className="flex items-center gap-1.5">
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"
            className="grid h-11 w-11 place-items-center rounded-full border border-border bg-background/60 text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Linkedin className="h-4 w-4" aria-hidden="true" />
          </a>
          <a href={X_URL} target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)"
            className="grid h-11 w-11 place-items-center rounded-full border border-border bg-background/60 text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <XIcon className="h-4 w-4" />
          </a>
        </li>
      </ul>
    </div>
  );
};

export default ContactLinks;
