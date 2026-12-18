'use client';

import { useId, useState } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import FieldError, { Req, RequiredNote, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import { isAcademicYear } from '@/app/lib/academicYear';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import { saveAcademicYear } from '@/app/admin/(panel)/applications/actions';

export default function AcademicYear({ value }: { value: string }) {
  const uid = useId();
  const canEdit = useCanEdit('applications');
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState(value);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const year = v.trim();
    if (!isAcademicYear(year)) {
      setErr(year ? 'Use the format 2026-27, where the second part is the next year.' : 'Enter the academic year.');
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const res = await saveAcademicYear(year);
      if ('error' in res) {
        setErr(res.fieldErrors?.year ?? res.error);
        sileo.error({ title: res.error });
        focusFirstInvalid(form);
      } else {
        sileo.success({ title: 'Academic year updated' });
        setEditing(false);
      }
    } catch {
      setErr('Could not save. Check your connection and try again.');
      sileo.error({ title: 'Could not save the academic year. Check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard id={`${uid}-t`} title="Current academic year" description="Change this at the start of each academic year.">
      {editing ? (
        <form onSubmit={save} noValidate className="grid gap-3">
          <RequiredNote />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <label htmlFor={`${uid}-y`} className={LABEL}>Academic year<Req /></label>
            <input
              id={`${uid}-y`}
              required
              value={v}
              onChange={(e) => setV(e.target.value)}
              maxLength={7}
              placeholder="2026-27"
              aria-invalid={!!err || undefined}
              aria-describedby={`${uid}-h${err ? ` ${uid}-e` : ''}`}
              className={`${INPUT} sm:w-40 aria-invalid:border-error aria-invalid:bg-error-bg`}
            />
            <p id={`${uid}-h`} className="mt-1.5 text-sm text-body">Format: 2026-27</p>
            <FieldError id={`${uid}-e`} text={err} />
          </div>
          <div className="flex gap-2 sm:pt-[26px] [&>button]:flex-1 sm:[&>button]:flex-none">
            <button type="submit" disabled={busy} className={`${BTN_PRIMARY} disabled:opacity-70`}>{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" disabled={busy} onClick={() => setEditing(false)} className={BTN_SECONDARY}>Cancel</button>
          </div>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-lg font-semibold text-ink">{value || 'Not set'}</p>
          {canEdit && <button type="button" onClick={() => { setV(value); setErr(''); setEditing(true); }} className={BTN_SECONDARY}>Edit</button>}
        </div>
      )}
    </SectionCard>
  );
}
