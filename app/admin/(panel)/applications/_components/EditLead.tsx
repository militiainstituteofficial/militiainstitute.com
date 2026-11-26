'use client';

import { useId, useRef, useState } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { updateLead } from '@/app/admin/(panel)/applications/actions';
import { courses } from '@/app/courses/data';
import { DISTRICTS } from '@/app/application/fields';
import type { Lead } from '@/app/admin/(panel)/applications/_components/LeadsTable';

const init = (l: Lead) => ({ kind: l.kind, name: l.name, phone: l.phone, course: l.course ?? '', district: l.district, town: l.town, message: l.message, notes: l.notes });

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-2 text-sm font-semibold text-error">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 flex-none">
        <path d="M8.3 2.5h7.4l5.8 5.8v7.4l-5.8 5.8H8.3l-5.8-5.8V8.3z" />
        <path d="M12 7.5v5.5M12 16.5h.01" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

export default function EditLead({ lead }: { lead: Lead }) {
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const [v, setV] = useState(init(lead));
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);

  const open = () => { setV(init(lead)); setErrs({}); setFormErr(''); ref.current?.showModal(); };
  const close = () => { if (!busy) ref.current?.close(); };
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV((p) => ({ ...p, [k]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrs({});
    setFormErr('');
    try {
      const res = await updateLead(lead.id, v);
      if ('error' in res) {
        setErrs(res.fieldErrors ?? {});
        setFormErr(res.fieldErrors ? '' : res.error);
        sileo.error({ title: res.error });
      } else {
        sileo.success({ title: lead.kind === 'enquiry' ? 'Enquiry updated' : 'Application updated' });
        ref.current?.close();
      }
    } finally {
      setBusy(false);
    }
  };

  const f = (k: keyof typeof v) => ({
    id: `${uid}-${k}`,
    value: v[k],
    onChange: set(k),
    'aria-invalid': !!errs[k] || undefined,
    'aria-describedby': errs[k] ? `${uid}-${k}-err` : undefined,
    className: `${INPUT} aria-invalid:border-error aria-invalid:bg-error-bg`,
  });
  const row = (k: keyof typeof v, label: string, el: React.ReactNode, cls = '') => (
    <div className={cls}>
      <label htmlFor={`${uid}-${k}`} className={LABEL}>{label}</label>
      {el}
      <FieldError id={`${uid}-${k}-err`} text={errs[k]} />
    </div>
  );

  return (
    <>
      <button type="button" onClick={open} aria-label={`Edit ${lead.name}`} className={BTN_SECONDARY}>Edit</button>
      <dialog
        ref={ref}
        aria-labelledby={`${uid}-t`}
        onCancel={(e) => { if (busy) e.preventDefault(); }}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-auto max-h-[90dvh] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-card border border-line bg-white p-0 text-ink backdrop:bg-navy/40 open:motion-safe:animate-rise"
      >
        <form onSubmit={save} noValidate className="p-6">
          <h2 id={`${uid}-t`} className="text-lg font-semibold text-ink">Edit {lead.kind === 'enquiry' ? 'enquiry' : 'application'}</h2>
          {formErr && (
            <p role="alert" className="mt-3 rounded-btn border border-error bg-error-bg p-3 text-sm font-semibold text-error">{formErr}</p>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {row('kind', 'Type', (
              <select {...f('kind')}>
                <option value="application">Application</option>
                <option value="enquiry">Enquiry</option>
              </select>
            ), 'sm:col-span-2')}
            {row('name', 'Name', <input {...f('name')} maxLength={80} />)}
            {row('phone', 'Mobile number', <input {...f('phone')} type="tel" inputMode="numeric" maxLength={14} />)}
            {row('course', 'Course', (
              <select {...f('course')}>
                <option value="">Select a course</option>
                {courses.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
              </select>
            ), 'sm:col-span-2')}
            {row('district', 'District', (
              <select {...f('district')}>
                <option value="">Select a district</option>
                {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            ))}
            {row('town', 'Town or place', <input {...f('town')} maxLength={60} />)}
            {v.kind === 'enquiry' && row('message', 'Message', <textarea {...f('message')} maxLength={1000} rows={4} />, 'sm:col-span-2')}
            {row('notes', 'Internal notes', <textarea {...f('notes')} maxLength={2000} rows={3} />, 'sm:col-span-2')}
          </div>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={close} disabled={busy} className={BTN_SECONDARY}>Cancel</button>
            <button type="submit" disabled={busy} className={`${BTN_PRIMARY} disabled:opacity-70`}>{busy ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
