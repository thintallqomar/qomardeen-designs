import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { openBooking } from '@/lib/booking';

/**
 * Mobile-only "Book a call" bar that slides up once the visitor scrolls past the top of the Hire page.
 * It sits below the chat bubble (z-40 vs z-50) and leaves the bottom-right corner free for it.
 */
/** Opens the same booking pop-up as the Hire hero (see src/lib/booking.ts). */
const StickyHireBar = () => {
  const [show, setShow] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    // Hide again once the contact section (which has its own Book a call button) is on screen.
    // Watched with an IntersectionObserver rather than measured on every scroll, which forced a layout per event.
    let contactVisible = false;
    let shown = false;
    // Only touches React state when the bar actually shows or hides, not on every scroll event.
    const update = () => {
      const next = window.scrollY > 520 && !contactVisible;
      if (next !== shown) { shown = next; setShow(next); }
    };
    const contact = document.getElementById('contact');
    const io = contact
      ? new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting || e.boundingClientRect.top < 0; update(); }, { rootMargin: '0px 0px -15% 0px' })
      : null;
    if (contact && io) io.observe(contact);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => { io?.disconnect(); window.removeEventListener('scroll', update); };
  }, []);

  return createPortal(
    <div
      aria-hidden={!show}
      className={`md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-md pl-4 pr-[9.5rem] pt-3 transition-transform duration-300 ${
        show ? 'translate-y-0' : 'translate-y-full'
      }`}
      style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <button
        type="button"
        onClick={e => openBooking(e.currentTarget)}
        aria-haspopup="dialog"
        tabIndex={show ? 0 : -1}
        className="btn-primary w-full !px-4 !py-3"
      >
        <CalendarDays className="w-4 h-4" />
        {t('hire.bookCall')}
      </button>
    </div>,
    document.body,
  );
};

export default StickyHireBar;
