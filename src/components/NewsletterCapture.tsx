import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Mail, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
// A plain check instead of a validation library: this form is in every page's footer, so it stays light.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const checkEmail = (raw: string) => {
  const value = raw.trim();
  return EMAIL_RE.test(value) && value.length <= 255 ? { success: true as const, data: value } : { success: false as const };
};

const NewsletterCapture = ({ compact = false }: { compact?: boolean }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = checkEmail(email);
    if (!result.success) {
      toast.error('Please enter a valid email');
      return;
    }

    setStatus('loading');
    try {
      // The sign-up function saves the address and emails a notification. If it is not deployed yet,
      // fall back to saving the address directly, so no sign-up is ever lost.
      const { data, error: fnError } = await supabase.functions.invoke('newsletter-subscribe', { body: { email: result.data } });
      const reply = data as { success?: boolean; already?: boolean; error?: string } | null;
      if (fnError || !reply?.success) {
        const status = (fnError as { context?: Response } | null)?.context?.status;
        if (reply?.error || (status && status !== 404 && status < 500)) throw new Error(reply?.error ?? 'subscribe failed');
        const { error } = await supabase.from('newsletter_subscribers').insert({ email: result.data });
        if (error && error.code !== '23505') throw error;
        if (error) { toast.info(t('newsletter.alreadySubscribed')); setStatus('success'); return; }
      } else if (reply.already) {
        toast.info(t('newsletter.alreadySubscribed'));
        setStatus('success');
        return;
      }

      setStatus('success');
      toast.success(t('newsletter.successToast'));
    } catch {
      toast.error(t('newsletter.errorToast'));
      setStatus('idle');
    }
  };

  if (compact) {
    return status === 'success' ? (
      <p className="flex items-center gap-1.5 text-sm text-primary"><CheckCircle className="w-4 h-4" />{t('newsletter.success')}</p>
    ) : (
      <form onSubmit={handleSubmit} className="flex w-full sm:w-auto items-center gap-2" aria-label={t('newsletter.title')}>
        <label htmlFor="footer-newsletter" className="sr-only">{t('newsletter.title')}</label>
        <input
          id="footer-newsletter"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder={t('newsletter.placeholder')}
          required
          disabled={status === 'loading'}
          className="h-10 min-w-0 flex-1 sm:w-56 rounded-full border border-border bg-background px-4 text-sm outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="h-10 shrink-0 rounded-full bg-foreground px-4 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50 inline-flex items-center gap-1.5"
        >
          {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : t('newsletter.subscribe')}
        </button>
      </form>
    );
  }

  return (
    <section className="py-16 md:py-20">
      <motion.div
        className="max-w-xl mx-auto text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase mb-5">
          <Mail className="w-3.5 h-3.5" />
          {t('newsletter.badge')}
        </div>

        <h2 className="t-h2 mb-3">
          {t('newsletter.title')}
        </h2>
        <p className="text-muted-foreground text-sm md:text-base mb-8 max-w-md mx-auto">
          {t('newsletter.subtitle')}
        </p>

        {status === 'success' ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center gap-2 text-primary font-medium"
          >
            <CheckCircle className="w-5 h-5" />
            {t('newsletter.success')}
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 w-full max-w-sm mx-auto">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={t('newsletter.placeholder')}
              required
              disabled={status === 'loading'}
              className="flex-1 min-w-0 w-full px-4 py-2.5 bg-secondary border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="shrink-0 px-5 py-2.5 min-h-11 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {status === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {t('newsletter.subscribe')} <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </section>
  );
};

export default NewsletterCapture;
