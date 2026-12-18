'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { submitLead, type FormState } from '@/app/application/actions';
import { courses } from '@/app/courses/data';
import { DISTRICTS, validateLead } from '@/app/application/fields';
import Icon from '@/app/components/Icon';
import { waLink } from '@/app/data';

const input = 'block h-13 w-full rounded-btn border border-line bg-white px-4 text-base text-ink motion-safe:transition-colors hover:border-muted focus-visible:border-blue aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error aria-invalid:bg-error-bg';
const legend = 'mb-5 text-xl font-semibold text-ink';

// Octagon alert glyph: errors read as icon + words, never colour alone.
function AlertGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 flex-none">
      <path d="M8.3 2.5h7.4l5.8 5.8v7.4l-5.8 5.8H8.3l-5.8-5.8V8.3z" />
      <path d="M12 7.5v5.5M12 16.5h.01" />
    </svg>
  );
}

// Visual marker only: the inputs carry `required`, so screen readers already announce it.
const Req = () => <span aria-hidden="true" className="ml-0.5 text-error">*</span>;

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-2 flex items-start gap-2 text-sm font-semibold text-error">
      <AlertGlyph />
      <span>{children}</span>
    </p>
  );
}

function Field({ id, label, error, hint, children, className }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-base font-semibold text-ink">{label}<Req /></label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-2 text-sm text-body">{hint}</p>}
      {error && <ErrorText id={`${id}-err`}>{error}</ErrorText>}
    </div>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-body">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// A dropped connection makes the server action throw; show a readable message instead of the error page.
async function send(prev: FormState, fd: FormData): Promise<FormState> {
  try { return await submitLead(prev, fd); } catch { return { ok: false, message: 'Could not reach the server. Check your internet connection and try again, or message us on WhatsApp.' }; }
}

export default function ApplicationForm({ kind, course, courseSlug }: { kind: 'application' | 'enquiry'; course: string; courseSlug?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(send, { ok: false });
  // Controlled so a failed submit does not clear what the visitor typed (React resets uncontrolled forms).
  const [v, setV] = useState({ name: '', phone: '', course, district: '', town: '', message: '' });
  const [consent, setConsent] = useState(false);
  // Errors on screen: from the browser check below or the server's reply; editing a field clears its error.
  const [err, setErr] = useState<Record<string, string>>({});
  const focusField = (k: string) => (document.getElementById(k) ?? document.querySelector<HTMLInputElement>(`[name="${k}"]`))?.focus();
  useEffect(() => { setErr(state.errors ?? {}); }, [state]);
  const submitLabel = kind === 'enquiry' ? 'Send enquiry' : 'Submit application';
  const doneRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (state.ok) doneRef.current?.focus(); }, [state.ok]);
  // After a failed submit, take keyboard and screen-reader users to the first problem.
  useEffect(() => {
    const first = Object.keys(state.errors ?? {})[0];
    if (first) focusField(first);
  }, [state.errors]);
  const clear = (k: string) => setErr(({ [k]: _, ...rest }) => rest);
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setV((p) => ({ ...p, [k]: e.target.value })); clear(k); };
  // Same rules as the server action, so mistakes are caught without a round trip. The server still re-checks.
  const check = (e: React.FormEvent<HTMLFormElement>) => {
    const errors = validateLead({ ...v, kind }).errors;
    if (!consent) errors.consent = 'Please agree so we can contact you.';
    const first = Object.keys(errors)[0];
    if (!first) return;
    e.preventDefault();
    setErr(errors);
    focusField(first);
  };
  const a11y = (k: string, hint = false) => {
    const ids = [hint ? `${k}-hint` : '', err[k] ? `${k}-err` : ''].filter(Boolean).join(' ');
    return { id: k, name: k, 'aria-invalid': !!err[k] || undefined, 'aria-describedby': ids || undefined };
  };

  if (state.ok) {
    return (
      <div role="status" className="rounded-card border border-line bg-white p-6 sm:p-10">
        <span className="grid size-12 place-items-center rounded-btn bg-mist text-2xl text-blue"><Icon name="check" /></span>
        <h2 ref={doneRef} tabIndex={-1} className="mt-5 text-h2 text-ink outline-none">{kind === 'enquiry' ? 'Enquiry received' : 'Application received'}</h2>
        <p className="mt-3 max-w-prose text-lead text-body">Thank you. We will contact you on the number you gave. If you would rather talk now, message us on WhatsApp.</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          <a className="btn" href={waLink()} rel="noopener" target="_blank"><Icon name="wa" /> <span>Message us on WhatsApp</span></a>
          <Link href="/courses" className="tlink ulink hit"><span>Browse courses</span></Link>
        </div>
      </div>
    );
  }

  const q = courseSlug ? `course=${encodeURIComponent(courseSlug)}` : '';
  const tabs = [
    { label: 'Apply for a course', href: `/application${q ? `?${q}` : ''}`, active: kind === 'application' },
    { label: 'Ask a question', href: `/application?kind=enquiry${q ? `&${q}` : ''}`, active: kind === 'enquiry' },
  ];
  const seg = 'flex min-h-11 items-center justify-center rounded-chip px-2 text-center text-sm font-semibold sm:px-3 sm:text-base motion-safe:transition-colors';

  return (
    <div className="rounded-card border border-line bg-white p-5 sm:p-8">
      <nav aria-label="Form type" className="grid grid-cols-2 gap-1 rounded-btn border border-line bg-lab p-1">
        {tabs.map((t) => (
          <Link key={t.label} href={t.href} aria-current={t.active ? 'page' : undefined} className={`${seg} ${t.active ? 'bg-white text-blue-deep ring-1 ring-line' : 'text-body hover:text-ink'}`}>{t.label}</Link>
        ))}
      </nav>

      <form action={action} onSubmit={check} noValidate className="mt-8 grid gap-8" aria-describedby={state.message ? 'form-msg' : undefined}>
        <input type="hidden" name="kind" value={kind} />
        {/* Honeypot: hidden from people and assistive tech. */}
        <div aria-hidden="true" className="sr-only">
          <label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        {state.message && (
          <div id="form-msg" role="alert" className="flex items-start gap-3 rounded-btn border border-error bg-error-bg p-4 font-semibold text-error">
            <AlertGlyph />
            <p>{state.message}</p>
          </div>
        )}

        <p className="text-sm text-body">Fields marked <span aria-hidden="true" className="text-error">*</span><span className="sr-only">with an asterisk</span> are required.</p>

        <fieldset className="m-0 min-w-0 border-0 p-0 grid gap-5">
          <legend className={legend}>Your details</legend>
          <Field id="name" label="Full name" error={err.name}>
            <input {...a11y('name')} className={input} autoComplete="name" required maxLength={80} value={v.name} onChange={set('name')} />
          </Field>
          <Field id="phone" label="Mobile number" error={err.phone} hint="We call or WhatsApp you on this number.">
            <div className="relative">
              <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-semibold text-body tabular-nums">+91</span>
              <input {...a11y('phone', true)} className={`${input} pl-14 tabular-nums`} type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={20} placeholder="10-digit number" value={v.phone} onChange={set('phone')} />
            </div>
          </Field>
        </fieldset>

        <fieldset className="m-0 min-w-0 border-0 p-0 grid gap-5 sm:grid-cols-2">
          <legend className={`${legend} sm:col-span-2`}>Course and place</legend>
          <Field id="course" label="Course" error={err.course} className="sm:col-span-2">
            <div className="relative">
              <select {...a11y('course')} className={`${input} appearance-none pr-11`} required value={v.course} onChange={set('course')}>
                <option value="">Select a course</option>
                {courses.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
              </select>
              <Chevron />
            </div>
          </Field>
          <Field id="district" label="District" error={err.district}>
            <div className="relative">
              <select {...a11y('district')} className={`${input} appearance-none pr-11`} required value={v.district} onChange={set('district')}>
                <option value="">Select your district</option>
                {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
              </select>
              <Chevron />
            </div>
          </Field>
          <Field id="town" label="Town or place" error={err.town}>
            <input {...a11y('town')} className={input} autoComplete="address-level2" required maxLength={60} value={v.town} onChange={set('town')} />
          </Field>
        </fieldset>

        {kind === 'enquiry' && (
          <fieldset className="m-0 min-w-0 border-0 p-0 grid gap-5">
            <legend className={legend}>Your question</legend>
            <Field id="message" label="What would you like to know?" error={err.message}>
              <textarea {...a11y('message')} className={`${input} h-36 py-3`} required maxLength={1000} value={v.message} onChange={set('message')} />
            </Field>
          </fieldset>
        )}

        <div>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base text-body">
            <input type="checkbox" name="consent" checked={consent} onChange={(e) => { setConsent(e.target.checked); clear('consent'); }} required aria-invalid={!!err.consent || undefined} aria-describedby={err.consent ? 'consent-err' : undefined} className="mt-0.5 size-6 flex-none cursor-pointer accent-blue" />
            <span>I agree that Militia may store my name, phone number and details above, and contact me about this {kind === 'enquiry' ? 'enquiry' : 'application'}. They are used only for that purpose.<Req /></span>
          </label>
          {err.consent && <ErrorText id="consent-err">{err.consent}</ErrorText>}
        </div>

        <button type="submit" disabled={pending} className="btn btn--lg w-full min-w-48 disabled:cursor-wait disabled:opacity-80 sm:w-auto sm:justify-self-start">{pending ? 'Sending…' : submitLabel}</button>
      </form>
    </div>
  );
}
