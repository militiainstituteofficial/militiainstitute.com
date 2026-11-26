'use client';

import { useId, useRef, useState, useTransition } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { createUser } from '@/app/admin/(panel)/users/actions';

const CHARS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generate() {
  const bytes = crypto.getRandomValues(new Uint32Array(16));
  return Array.from(bytes, (n) => CHARS[n % CHARS.length]).join('');
}

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error">
      <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="M6 1.5 11 10.5H1L6 1.5Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M6 5v2.5M6 9v.01" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
      {text}
    </p>
  );
}

export default function AddUserForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') ?? '').trim();
    const role = String(fd.get('role'));
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (password.length < 12) next.password = 'Use at least 12 characters.';
    setErrors(next);
    if (next.email || next.password) return;
    start(async () => {
      const res = await createUser(email, password, role);
      if ('error' in res) {
        setErrors(res.field ? { [res.field]: res.error } : { form: res.error });
        return;
      }
      sileo.success({ title: 'User added' });
      formRef.current?.reset();
      setPassword('');
      setErrors({});
    });
  };

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={`${uid}-email`} className={LABEL}>Email</label>
        <input
          id={`${uid}-email`}
          name="email"
          type="email"
          autoComplete="off"
          required
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${uid}-email-err` : undefined}
          className={INPUT}
        />
        <FieldError id={`${uid}-email-err`} text={errors.email} />
      </div>
      <div>
        <label htmlFor={`${uid}-role`} className={LABEL}>Access</label>
        <select id={`${uid}-role`} name="role" defaultValue="viewer" className={INPUT}>
          <option value="viewer">Viewer (read only)</option>
          <option value="admin">Admin (can change things)</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${uid}-pw`} className={LABEL}>Temporary password</label>
        <div className="flex flex-wrap gap-2">
          <input
            id={`${uid}-pw`}
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            required
            minLength={12}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errors.password}
            aria-describedby={`${errors.password ? `${uid}-pw-err ` : ''}${uid}-pw-hint`}
            className={`${INPUT} min-w-0 flex-1 basis-56`}
          />
          <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show} className={BTN_SECONDARY}>
            {show ? 'Hide' : 'Show'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPassword(generate());
              setShow(true);
            }}
            className={BTN_SECONDARY}
          >
            Generate
          </button>
        </div>
        <FieldError id={`${uid}-pw-err`} text={errors.password} />
        <p id={`${uid}-pw-hint`} className="mt-1.5 text-sm text-body">
          At least 12 characters. Share the password privately; they can&apos;t change it themselves yet.
        </p>
      </div>
      {errors.form && (
        <div className="sm:col-span-2" role="alert">
          <FieldError id={`${uid}-form-err`} text={errors.form} />
        </div>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className={`${BTN_PRIMARY} disabled:opacity-70`}>
          {pending ? 'Adding…' : 'Add user'}
        </button>
      </div>
    </form>
  );
}
