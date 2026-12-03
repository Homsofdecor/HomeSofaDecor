import { useState } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { notifyAdminFn } from '@/lib/notify.functions';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LeadFormField {
  name: string;
  label: string;
  type?: 'text' | 'tel' | 'email' | 'textarea' | 'select' | 'date';
  required?: boolean;
  placeholder?: string;
  options?: string[]; // for select
  defaultValue?: string;
}

interface LeadFormProps {
  /** Identifies the lead source in CRM / inbox (e.g. "Quote Request", "Showroom Booking") */
  source: string;
  fields: LeadFormField[];
  submitLabel?: string;
  /** Path to redirect to on success (default: /thank-you) */
  redirectTo?: string;
  /** Extra classes for the form container, merged over the defaults. */
  className?: string;
  /** 'ads_lp' sends the alert email to the ads lead inbox. */
  notifyChannel?: 'ads_lp';
  /** Label for the submit button's id prefix, lets one page host two forms. */
  idPrefix?: string;
}

const LeadForm = ({ source, fields, submitLabel = 'Submit', redirectTo = '/thank-you', className, notifyChannel, idPrefix }: LeadFormProps) => {
  const navigate = useNavigate();
  const notifyAdminSrv = useServerFn(notifyAdminFn);
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map(f => [f.name, f.defaultValue || '']))
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (name: string, val: string) => {
    setValues(p => ({ ...p, [name]: val }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    fields.forEach(f => {
      const v = (values[f.name] || '').trim();
      if (f.required && !v) errs[f.name] = `${f.label} is required`;
      else if (f.type === 'tel' && v && !/^[6-9]\d{9}$/.test(v)) errs[f.name] = 'Enter a valid 10-digit number';
      else if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errs[f.name] = 'Enter a valid email';
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    const payload: Record<string, string> = {
      ...values,
      source,
      source_page: window.location.pathname,
      ...(notifyChannel ? { channel: notifyChannel } : {}),
    };

    // Best-effort write to enquiries once there's enough to route the lead -
    // name and a way to reach them (phone or email; email is optional on
    // forms where phone/WhatsApp is already required, so this can't require
    // both). Always notify the admin inbox too. Success means either channel
    // actually captured the lead - not just that the notification request
    // was accepted, since email delivery depends on RESEND_API_KEY being
    // configured (see CLIENT-INPUTS.md) and shouldn't block the DB write.
    const attemptInsert = Boolean(values.name && (values.phone || values.email));
    const [supaRes, notifyRes] = await Promise.allSettled([
      attemptInsert
        ? supabase.from('enquiries').insert({
            name: values.name,
            phone: values.phone || '',
            email: values.email || '',
            message: [source, ...Object.entries(values).filter(([k]) => !['name', 'phone', 'email'].includes(k)).map(([k, v]) => `${k}: ${v}`)].join('\n'),
            source_page: window.location.pathname,
          })
        : Promise.resolve(null),
      notifyAdminSrv({ data: { subject: `[HSD] ${source}`, ...payload } }),
    ]);

    setLoading(false);
    const supaOk = attemptInsert && supaRes.status === 'fulfilled' && !(supaRes.value as { error?: unknown } | null)?.error;
    const notifyOk = notifyRes.status === 'fulfilled' && notifyRes.value === true;
    const ok = supaOk || notifyOk;
    if (ok) {
      // Marker read by the thank-you page: only a real submission may fire the ad conversion.
      try { sessionStorage.setItem('hsd_lead_pending', String(Date.now())); } catch { /* storage blocked */ }
      navigate(redirectTo);
    } else {
      toast.error('Something went wrong. Please try again or WhatsApp us.');
    }
  };

  const autoCompleteFor = (f: LeadFormField): string | undefined => {
    if (f.type === 'tel') return 'tel';
    if (f.type === 'email') return 'email';
    if (f.name === 'name') return 'name';
    return undefined;
  };

  return (
    <form onSubmit={onSubmit} className={cn('space-y-4 bg-card border border-border rounded-2xl p-6 shadow-xs', className)}>
      <input type="hidden" name="source" value={source} />
      {fields.map(f => {
        const err = errors[f.name];
        const fieldId = `lf-${(idPrefix || source).replace(/\W+/g, '-')}-${f.name}`;
        const errorId = `${fieldId}-error`;
        const base = `w-full rounded-lg border px-3 py-2.5 text-sm bg-background outline-hidden transition-colors ${err ? 'border-destructive' : 'border-border focus:border-secondary'}`;
        return (
          <div key={f.name}>
            <label htmlFor={fieldId} className="block text-sm font-medium mb-1.5 text-foreground">
              {f.label}
              {f.required
                ? <span className="text-destructive ml-0.5">*</span>
                : <span className="text-muted-foreground font-normal ml-1">(optional)</span>}
            </label>
            {f.type === 'textarea' ? (
              <textarea
                id={fieldId}
                value={values[f.name] || ''}
                onChange={e => update(f.name, e.target.value)}
                placeholder={f.placeholder}
                rows={4}
                className={base + ' resize-none'}
                maxLength={1000}
                required={f.required}
                aria-required={f.required}
                aria-invalid={!!err}
                aria-describedby={err ? errorId : undefined}
              />
            ) : f.type === 'select' ? (
              <select
                id={fieldId}
                value={values[f.name] || ''}
                onChange={e => update(f.name, e.target.value)}
                className={base}
                required={f.required}
                aria-required={f.required}
                aria-invalid={!!err}
                aria-describedby={err ? errorId : undefined}
              >
                <option value="">Select…</option>
                {(f.options || []).map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input
                id={fieldId}
                type={f.type || 'text'}
                inputMode={f.type === 'tel' ? 'numeric' : undefined}
                autoComplete={autoCompleteFor(f)}
                value={values[f.name] || ''}
                onChange={e => {
                  if (f.type === 'tel') update(f.name, e.target.value.replace(/\D/g, '').slice(0, 10));
                  else update(f.name, e.target.value);
                }}
                placeholder={f.placeholder}
                className={base}
                maxLength={f.type === 'tel' ? 10 : 255}
                required={f.required}
                aria-required={f.required}
                aria-invalid={!!err}
                aria-describedby={err ? errorId : undefined}
              />
            )}
            {err && <p id={errorId} className="text-xs text-destructive mt-1">{err}</p>}
          </div>
        );
      })}

      <button
        type="submit"
        disabled={loading}
        data-cta="form_submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-medium py-3 text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 shadow-md"
      >
        {loading ? (
          <span className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
        ) : (
          <><Send className="h-4 w-4" /> {submitLabel}</>
        )}
      </button>
    </form>
  );
};

export default LeadForm;