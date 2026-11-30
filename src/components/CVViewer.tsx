import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, Loader2, RotateCcw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import IconTooltip from './IconTooltip';
import { fetchCvBlob, downloadCv, CV_FILENAME } from '@/lib/cv';

const btnFocus =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';
const solidBtn = `inline-flex min-h-10 items-center justify-center gap-2 px-4 py-2 rounded-full bg-foreground text-background text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed ${btnFocus}`;
const lineBtn = `inline-flex min-h-10 items-center justify-center gap-2 px-4 py-2 rounded-full border border-border text-sm font-semibold hover:bg-secondary active:scale-[0.98] transition ${btnFocus}`;

const FOCUSABLE = 'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

interface CVViewerProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Full-screen CV preview, shared by the Home hero and the Hire page.
 * Loads the current CV (Admin upload first, then the built-in copies), shows it in the browser's own
 * PDF viewer, and offers Download in the toolbar. Focus stays inside while open and returns to the
 * button that opened it; Escape closes; the page behind does not scroll.
 */
const CVViewer = ({ open, onClose }: CVViewerProps) => {
  const { t } = useTranslation();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  // Phones (Android Chrome and others) report that they cannot show a PDF inside a page; they get
  // download / open-in-new-tab instead of an empty frame.
  const inline = typeof navigator === 'undefined' || (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled !== false;

  // The CDN serves the PDF with `CSP: default-src 'none'`, which Chrome
  // enforces on any frame that renders it, blocking the PDF viewer.
  // Fetching the file client-side and rendering it from a blob URL
  // sidesteps the frame CSP entirely.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let createdUrl: string | null = null;
    setFailed(false);
    setBlobUrl(null);

    (async () => {
      try {
        const blob = await fetchCvBlob();
        if (!blob) throw new Error('CV unavailable');
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setBlobUrl(createdUrl);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [open, attempt]);

  const handleDownload = useCallback(async () => {
    if (blobUrl) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = CV_FILENAME;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }
    // Not loaded (still loading or failed): fetch it again just for the download.
    if (busy) return;
    setBusy(true);
    const ok = await downloadCv();
    setBusy(false);
    if (!ok) toast.error(t('cv.loadFailed'));
  }, [blobUrl, busy, t]);

  // Scroll lock, Escape, focus trap, and focus back to the opener on close.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => el.offsetParent !== null && !el.dataset.guard);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = dialogRef.current.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey, true);
    // after the open animation has mounted the dialog
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    return () => {
      cancelAnimationFrame(id);
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey, true);
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  const downloadLabel = t('cv.download');

  // Focus guards: Tab out of the PDF (a separate document the key handler cannot see) lands on one of
  // these and is sent back into the viewer instead of leaving it.
  const focusEdge = (edge: 'first' | 'last') => () => {
    const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(el => el.offsetParent !== null && !el.dataset.guard);
    (edge === 'first' ? items[0] : items[items.length - 1])?.focus();
  };

  // Portal to <body> so the viewer escapes any transformed hero stacking context
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <span tabIndex={0} data-guard="1" onFocus={focusEdge('last')} className="sr-only" />
          {/* Viewer toolbar */}
          <div className="flex items-center justify-between gap-3 px-3 sm:px-4 md:px-6 h-14 border-b border-border shrink-0">
            <h2 id={titleId} className="min-w-0 text-sm font-semibold truncate">{t('cv.viewerTitle')}</h2>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={busy}
                aria-label={downloadLabel}
                className={`${solidBtn} min-w-10 px-3 sm:px-4`}
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Download className="w-4 h-4" aria-hidden="true" />}
                <span className="hidden sm:inline">{downloadLabel}</span>
              </button>
              <IconTooltip label={t('cv.close')}>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={onClose}
                  aria-label={t('cv.close')}
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors ${btnFocus}`}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </IconTooltip>
            </div>
          </div>

          {/* Rendered document */}
          <div className="flex-1 min-h-0 p-2 md:p-4">
            {!blobUrl && !failed && (
              <div role="status" className="w-full h-full flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                {t('cv.loading')}
              </div>
            )}
            {failed && (
              <div role="alert" className="w-full h-full flex flex-col items-center justify-center gap-4 text-center px-6">
                <p className="text-sm text-muted-foreground max-w-sm">{t('cv.loadFailed')}</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button type="button" onClick={() => setAttempt(a => a + 1)} className={lineBtn}>
                    <RotateCcw className="w-4 h-4" aria-hidden="true" /> {t('cv.retry')}
                  </button>
                  <button type="button" onClick={handleDownload} disabled={busy} className={solidBtn}>
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Download className="w-4 h-4" aria-hidden="true" />}
                    {downloadLabel}
                  </button>
                </div>
              </div>
            )}
            {blobUrl && inline && (
              <iframe
                src={blobUrl}
                title={t('cv.viewerTitle')}
                className="w-full h-full rounded-xl border border-border bg-card"
              />
            )}
            {blobUrl && !inline && (
              <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-center px-6">
                <p className="text-sm text-muted-foreground max-w-sm">{t('cv.noInline')}</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button type="button" onClick={handleDownload} className={solidBtn}>
                    <Download className="w-4 h-4" aria-hidden="true" /> {downloadLabel}
                  </button>
                  <a href={blobUrl} target="_blank" rel="noopener noreferrer" className={lineBtn}>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" /> {t('cv.openExternal')}
                  </a>
                </div>
              </div>
            )}
          </div>
          <span tabIndex={0} data-guard="1" onFocus={focusEdge('first')} className="sr-only" />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default CVViewer;
