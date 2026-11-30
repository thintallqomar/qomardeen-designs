import { useEffect, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import Cal, { getCalApi } from '@calcom/embed-react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, ExternalLink, Loader2, Mail, X } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { BOOKING_LINK, BOOKING_URL, closeBooking, takeBookingOpener, useBookingOpen } from '@/lib/booking';

const NAMESPACE = 'book-call';
const EMAIL = 'qomardeentijani@gmail.com';
/** If the calendar has not shown up by then (blocked script, offline), say so instead of spinning forever. */
const TIMEOUT_MS = 15000;

type Status = 'loading' | 'ready' | 'failed';

/**
 * The centred "Book a call" pop-up: the official Cal.com inline embed inside an accessible dialog.
 * Escape, the close button and a click on the backdrop close it; the page behind does not scroll while it is open;
 * focus moves into it and returns to the button that opened it. Follows the site's light/dark theme.
 * If the calendar fails to load, it says so and offers the booking page and email: it never redirects on its own.
 */
const BookingDialog = () => {
  const { t } = useTranslation();
  const open = useBookingOpen();
  const { theme } = useTheme();
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    if (!open) return;
    setStatus('loading');
    let alive = true;
    const timer = window.setTimeout(() => { if (alive) setStatus(s => (s === 'ready' ? s : 'failed')); }, TIMEOUT_MS);
    getCalApi({ namespace: NAMESPACE })
      .then(cal => {
        if (!alive) return;
        cal('ui', { theme, hideEventTypeDetails: false, layout: 'month_view' });
        cal('on', { action: 'linkReady', callback: () => { if (alive) setStatus('ready'); } });
        cal('on', { action: 'linkFailed', callback: () => { if (alive) setStatus('failed'); } });
      })
      .catch(() => { if (alive) setStatus('failed'); });
    return () => { alive = false; window.clearTimeout(timer); };
  }, [open, theme]);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={v => { if (!v) closeBooking(); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay onClick={closeBooking} className="fixed inset-0 z-[60] bg-background/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby="booking-desc"
          onCloseAutoFocus={e => {
            const back = takeBookingOpener();
            if (back && document.contains(back)) { e.preventDefault(); back.focus(); }
          }}
          className="booking-dialog fixed z-[61] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col overflow-hidden border border-border bg-background shadow-2xl
            w-[calc(100vw-1.5rem)] h-[calc(100dvh-1.5rem)] rounded-2xl
            sm:w-[min(720px,calc(100vw-3rem))] sm:h-[min(760px,calc(100dvh-3rem))]
            data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
                <CalendarDays className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <DialogPrimitive.Title className="font-semibold leading-tight">{t('booking.title')}</DialogPrimitive.Title>
                <DialogPrimitive.Description id="booking-desc" className="text-xs text-muted-foreground truncate">{t('booking.desc')}</DialogPrimitive.Description>
              </div>
            </div>
            <DialogPrimitive.Close
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t('booking.close')}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>

          <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {status !== 'failed' && (
              <Cal
                namespace={NAMESPACE}
                calLink={BOOKING_LINK}
                config={{ theme, layout: 'month_view' }}
                style={{ width: '100%', minHeight: '100%' }}
              />
            )}
            {status === 'loading' && (
              <div role="status" className="absolute inset-0 grid place-items-center bg-background">
                <span className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  {t('booking.loading')}
                </span>
              </div>
            )}
            {status === 'failed' && (
              <div role="alert" className="grid h-full place-items-center p-6 text-center">
                <div className="max-w-sm">
                  <p className="font-semibold">{t('booking.failedTitle')}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{t('booking.failedBody')}</p>
                  <div className="mt-5 flex flex-col sm:flex-row justify-center gap-3">
                    <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn-primary">
                      {t('booking.openPage')} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <a href={`mailto:${EMAIL}`} className="btn-outline">
                      <Mail className="h-4 w-4" aria-hidden="true" /> {t('booking.email')}
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default BookingDialog;
