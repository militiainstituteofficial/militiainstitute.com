'use client';

import { useId, useRef, useState } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import FieldError, { Req, RequiredNote, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import { updateLead } from '@/app/admin/(panel)/applications/actions';
import { courses } from '@/app/courses/data';
import { DISTRICTS, validateLead } from '@/app/application/fields';
import type { Lead } from '@/app/admin/(panel)/applications/_components/LeadsTable';
import Select from '@/app/admin/(panel)/_components/ui/Select';

const init = (l: Lead) => ({ kind: l.kind, name: l.name, phone: l.phone, course: l.course ?? '', district: l.district, town: l.town, message: l.message, notes: l.notes });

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

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setFormErr('');
    // Same rules as updateLead, so mistakes show before the round trip.
    const { errors } = validateLead(v, lead.course ?? undefined);
    setErrs(errors);
    if (Object.keys(errors).length) {
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    setBusy(true);
    try {
      const res = await updateLead(lead.id, v);
      if ('error' in res) {
        setErrs(res.fieldErrors ?? {});
        setFormErr(res.fieldErrors ? '' : res.error);
        sileo.error({ title: res.error });
        focusFirstInvalid(form);
      } else {
        sileo.success({ title: lead.kind === 'enquiry' ? 'Enquiry updated' : 'Application updated' });
        ref.current?.close();
      }
    } catch {
      setFormErr('Could not save. Check your connection and try again.');
      sileo.error({ title: 'Could not save the changes. Check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  };

  const f = (k: keyof typeof v) => ({
    id: `${uid}-${k}`,
    value: v[k],
    onChange: set(k),
    required: k !== 'notes',
    'aria-invalid': !!errs[k] || undefined,
    'aria-describedby': errs[k] ? `${uid}-${k}-err` : undefined,
    className: `${INPUT} aria-invalid:border-error aria-invalid:bg-error-bg`,
  });
  // Same as f(), with the custom Select's onChange(value) signature.
  const fs = (k: keyof typeof v) => ({ ...f(k), onChange: (x: string) => setV((p) => ({ ...p, [k]: x })) });
  const row = (k: keyof typeof v, label: string, el: React.ReactNode, cls = '') => (
    <div className={cls}>
      <label htmlFor={`${uid}-${k}`} className={LABEL}>{label}{k !== 'notes' && <Req />}</label>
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
          <div className="mt-2"><RequiredNote /></div>
          {formErr && (
            <p role="alert" className="mt-3 rounded-btn border border-error bg-error-bg p-3 text-sm font-semibold text-error">{formErr}</p>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {row('kind', 'Type', (
              <Select {...fs('kind')} options={[{ value: 'application', label: 'Application' }, { value: 'enquiry', label: 'Enquiry' }]} />
            ), 'sm:col-span-2')}
            {row('name', 'Name', <input {...f('name')} maxLength={80} />)}
            {row('phone', 'Mobile number', <input {...f('phone')} type="tel" inputMode="numeric" maxLength={20} />)}
            {row('course', 'Course', (
              <Select {...fs('course')} options={[{ value: '', label: 'Select a course' }, ...courses.map((c) => ({ value: c.name, label: c.name }))]} />
            ), 'sm:col-span-2')}
            {row('district', 'District', (
              <Select {...fs('district')} options={[{ value: '', label: 'Select a district' }, ...DISTRICTS.map((d) => ({ value: d, label: d }))]} />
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
