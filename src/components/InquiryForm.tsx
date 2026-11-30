import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, CheckCircle, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import Icon3D from './Icon3D';
import { invokeFunction } from '@/lib/invokeFunction';

const ease = [0.25, 0.1, 0.25, 1] as const;

const PROJECT_TYPES = [
  'Product design (end-to-end)',
  'UI/UX design',
  'Design system',
  'Dashboard / data visualization',
  'Mobile app design',
  'Design audit / consultation',
  'Full-time role',
  'Something else',
];

/** Values sent to the backend (free text, unchanged contract): a job enquiry uses one of these. */
const ROLE_TYPES = ['Full-time role', 'Contract role'];
const ROLE_LABEL_KEYS = ['inquiry.t7', 'inquiry.tContract'];
/** A project enquiry: everything in PROJECT_TYPES except the full-time role. */
const PROJECT_ONLY = PROJECT_TYPES.filter(v => v !== 'Full-time role');

const BUDGETS = ['Under $1,000', '$1,000 – $3,000', '$3,000 – $7,000', '$7,000+', 'Not sure yet'];
const TIMELINES = ['ASAP', 'Within 1 month', '1–3 months', 'Flexible'];

const buildSchema = (t: (key: string) => string) => z.object({
  name: z.string().trim().min(1, t('inquiry.errName')).max(100),
  email: z.string().trim().email(t('inquiry.errEmail')).max(255),
  company: z.string().trim().max(150).optional().or(z.literal('')),
  projectType: z.string().trim().min(1, t('inquiry.errType')).max(100),
  budget: z.string().trim().max(100).optional().or(z.literal('')),
  timeline: z.string().trim().max(100).optional().or(z.literal('')),
  message: z.string().trim().min(10, t('inquiry.errMsg')).max(4000),
});

const emptyForm = {
  name: '', email: '', company: '', projectType: '', budget: '', timeline: '', message: '',
};

const fieldClass = (invalid?: boolean) =>
  `border-border focus:border-primary ${invalid ? 'border-destructive' : ''}`;

const selectClass =
  'w-full h-10 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-primary';

const InquiryForm = () => {
  const [form, setForm] = useState({ ...emptyForm, projectType: ROLE_TYPES[0] });
  // Who is writing: a team hiring for a role (shown first) or someone with a project. Only changes which options show.
  const [kind, setKind] = useState<'job' | 'project'>('job');
  const pickKind = (k: 'job' | 'project') => {
    setKind(k);
    setForm(prev => ({
      ...prev,
      projectType: k === 'job' ? (ROLE_TYPES.includes(prev.projectType) ? prev.projectType : ROLE_TYPES[0]) : (PROJECT_ONLY.includes(prev.projectType) ? prev.projectType : ''),
      budget: k === 'job' ? '' : prev.budget,
    }));
  };
  // "Hiring for a role" / "I have a project" buttons elsewhere on the page pre-select the matching option.
  useEffect(() => {
    const on = (e: Event) => {
      const k = (e as CustomEvent<'job' | 'project'>).detail;
      if (k === 'job' || k === 'project') pickKind(k);
    };
    window.addEventListener('inquiry:kind', on);
    return () => window.removeEventListener('inquiry:kind', on);
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();
  const schema = buildSchema(t);

  const set = (key: keyof typeof emptyForm, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach(i => {
        if (i.path[0]) fieldErrors[i.path[0] as string] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await invokeFunction('submit-inquiry', parsed.data);
      setSuccess(true);
      setForm({ ...emptyForm, projectType: kind === 'job' ? ROLE_TYPES[0] : '' });
      toast({ title: t('inquiry.toastOkTitle'), description: t('inquiry.toastOkBody') });
    } catch (err) {
      // Show the server's own reason when there is one (e.g. too many messages), else the usual text.
      const reason = err instanceof Error && !/check your connection/i.test(err.message) ? err.message : '';
      toast({
        title: t('inquiry.toastFailTitle'),
        description: reason || t('inquiry.toastFailBody'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="inquiry-glass p-6 md:p-8">
      <AnimatePresence mode="wait">
        {success ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center py-10"
          >
            <Icon3D variant="success" size="xl" className="mb-6"><CheckCircle /></Icon3D>
            <h3 className="text-xl font-semibold mb-2">{t('inquiry.okTitle')}</h3>
            <p className="text-muted-foreground mb-6 max-w-sm">
              {t('inquiry.okBody')}
            </p>
            <Button variant="outline" onClick={() => setSuccess(false)}>{t('inquiry.another')}</Button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h3 className="text-xl font-semibold mb-1">{t('inquiry.title')}</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {t('inquiry.sub')}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <fieldset>
                <legend className="text-sm font-medium mb-2">{t('inquiry.kindLegend')}</legend>
                <div className="grid grid-cols-2 gap-1 rounded-full border border-border bg-background/50 p-1">
                  {(['job', 'project'] as const).map(k => (
                    <label key={k} className={`relative cursor-pointer rounded-full px-3 py-2.5 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${kind === k ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}>
                      <input type="radio" name="iq-kind" value={k} checked={kind === k} onChange={() => pickKind(k)} className="sr-only" />
                      {t(k === 'job' ? 'inquiry.kindJob' : 'inquiry.kindProject')}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="iq-name" className="text-sm font-medium">{t('inquiry.nameL')}</label>
                  <Input id="iq-name" value={form.name} onChange={e => set('name', e.target.value)} autoComplete="name"
                    aria-invalid={!!errors.name} aria-describedby={errors.name ? 'iq-name-err' : undefined}
                    placeholder={t('inquiry.namePh')} className={fieldClass(!!errors.name)} />
                  {errors.name && <p id="iq-name-err" className="text-xs text-destructive">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <label htmlFor="iq-email" className="text-sm font-medium">{t('inquiry.emailL')}</label>
                  <Input id="iq-email" type="email" value={form.email} onChange={e => set('email', e.target.value)} autoComplete="email"
                    aria-invalid={!!errors.email} aria-describedby={errors.email ? 'iq-email-err' : undefined}
                    placeholder={t('inquiry.emailPh')} className={fieldClass(!!errors.email)} />
                  {errors.email && <p id="iq-email-err" className="text-xs text-destructive">{errors.email}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="iq-company" className="text-sm font-medium">{t('inquiry.companyL')} <span className="text-muted-foreground font-normal">{t('inquiry.optional')}</span></label>
                  <Input id="iq-company" value={form.company} onChange={e => set('company', e.target.value)}
                    placeholder={t('inquiry.companyPh')} className={fieldClass()} />
                </div>
                <div className="space-y-2">
                  <label htmlFor="iq-type" className="text-sm font-medium">{t(kind === 'job' ? 'inquiry.roleTypeL' : 'inquiry.typeL')}</label>
                  <select id="iq-type" value={form.projectType} onChange={e => set('projectType', e.target.value)}
                    aria-invalid={!!errors.projectType} aria-describedby={errors.projectType ? 'iq-type-err' : undefined}
                    className={`${selectClass} ${errors.projectType ? 'border-destructive' : ''}`}>
                    {kind === 'job'
                      ? ROLE_TYPES.map((v, i) => <option key={v} value={v}>{t(ROLE_LABEL_KEYS[i])}</option>)
                      : <>
                          <option value="">{t('inquiry.typeSelect')}</option>
                          {PROJECT_TYPES.map((v, i) => v === 'Full-time role' ? null : <option key={v} value={v}>{t(`inquiry.t${i + 1}`)}</option>)}
                        </>}
                  </select>
                  {errors.projectType && <p id="iq-type-err" className="text-xs text-destructive">{errors.projectType}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {kind === 'project' && <div className="space-y-2">
                  <label htmlFor="iq-budget" className="text-sm font-medium">{t('inquiry.budgetL')} <span className="text-muted-foreground font-normal">{t('inquiry.optional')}</span></label>
                  <select id="iq-budget" value={form.budget} onChange={e => set('budget', e.target.value)} className={selectClass}>
                    <option value="">{t('inquiry.budgetSelect')}</option>
                    {BUDGETS.map((v, i) => <option key={v} value={v}>{i === BUDGETS.length - 1 ? t('inquiry.b5') : v}</option>)}
                  </select>
                </div>}
                <div className="space-y-2">
                  <label htmlFor="iq-timeline" className="text-sm font-medium">{t('inquiry.timelineL')} <span className="text-muted-foreground font-normal">{t('inquiry.optional')}</span></label>
                  <select id="iq-timeline" value={form.timeline} onChange={e => set('timeline', e.target.value)} className={selectClass}>
                    <option value="">{t('inquiry.timelineSelect')}</option>
                    {TIMELINES.map((v, i) => <option key={v} value={v}>{t(`inquiry.tl${i + 1}`)}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="iq-message" className="text-sm font-medium">{t(kind === 'job' ? 'inquiry.messageLJob' : 'inquiry.messageL')}</label>
                <Textarea id="iq-message" value={form.message} onChange={e => set('message', e.target.value)}
                  aria-invalid={!!errors.message} aria-describedby={errors.message ? 'iq-message-err' : undefined}
                  placeholder={t(kind === 'job' ? 'inquiry.messagePhJob' : 'inquiry.messagePh')}
                  className={`resize-none min-h-[140px] ${fieldClass(!!errors.message)}`} />
                {errors.message && <p id="iq-message-err" className="text-xs text-destructive">{errors.message}</p>}
              </div>

              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} transition={{ duration: 0.2, ease }}>
                <Button type="submit" disabled={submitting} className="w-full btn-primary disabled:opacity-50">
                  {submitting
                    ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{t('inquiry.sending')}</>
                    : <><Send className="w-4 h-4 mr-2" />{t(kind === 'job' ? 'inquiry.sendJob' : 'inquiry.send')}</>}
                </Button>
              </motion.div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InquiryForm;
