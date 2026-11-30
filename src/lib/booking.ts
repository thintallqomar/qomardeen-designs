import { useSyncExternalStore } from 'react';

/** The one booking page used everywhere on the site. */
export const BOOKING_LINK = 'qomardeen-tijani';
export const BOOKING_URL = `https://cal.com/${BOOKING_LINK}`;

/*
 * One shared "Book a call" pop-up for the whole site (Hire hero, the mobile sticky bar, Contact).
 * Any button calls openBooking(); <BookingDialog/> (mounted once in App) shows the Cal.com embed.
 * The element that opened it gets focus back when it closes.
 */
let open = false;
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

export const openBooking = (from?: EventTarget | null) => {
  opener = from instanceof HTMLElement ? from : (document.activeElement as HTMLElement | null);
  open = true;
  emit();
};

export const closeBooking = () => {
  open = false;
  emit();
};

/** Who opened the pop-up, so focus can return there. Cleared once read. */
export const takeBookingOpener = () => {
  const el = opener;
  opener = null;
  return el;
};

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useBookingOpen = () => useSyncExternalStore(subscribe, () => open, () => false);
