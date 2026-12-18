'use client';

import { useId, useRef, useState, useTransition } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import FieldError, { Req, RequiredNote, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import SectionPicker from '@/app/admin/(panel)/users/_components/SectionPicker';
import { createUser } from '@/app/admin/(panel)/users/actions';
import Select from '@/app/admin/(panel)/_components/ui/Select';

const CHARS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generate() {
  const bytes = crypto.getRandomValues(new Uint32Array(16));
  return Array.from(bytes, (n) => CHARS[n % CHARS.length]).join('');
}

export default function AddUserForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [role, setRole] = useState('viewer');
  const [sections, setSections] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const email = String(fd.get('email') ?? '').trim();
    const next: typeof errors = {};
    if (!email) next.email = 'Enter an email address.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter a temporary password.';
    else if (password.length < 12) next.password = 'Use at least 12 characters.';
    setErrors(next);
    if (next.email || next.password) {
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    start(async () => {
      try {
        const res = await createUser(email, password, role, sections);
        if ('error' in res) {
          setErrors(res.field ? { [res.field]: res.error } : { form: res.error });
          sileo.error({ title: res.field ? 'Fix the highlighted fields.' : res.error });
          if (res.field) focusFirstInvalid(form);
          return;
        }
        sileo.success({ title: 'User added' });
        formRef.current?.reset();
        setPassword('');
        setRole('viewer');
        setSections([]);
        setErrors({});
      } catch {
        sileo.error({ title: 'Could not add the user. Check your connection and try again.' });
      }
    });
  };

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><RequiredNote /></div>
      <div className="min-w-0">
        <label htmlFor={`${uid}-email`} className={LABEL}>Email<Req /></label>
        <input
          id={`${uid}-email`}
          name="email"
          type="email"
          autoComplete="off"
          required
          maxLength={254}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${uid}-email-err` : undefined}
          className={INPUT}
        />
        <FieldError id={`${uid}-email-err`} text={errors.email} />
      </div>
      <div className="min-w-0">
        <label htmlFor={`${uid}-role`} className={LABEL}>Access<Req /></label>
        <Select id={`${uid}-role`} value={role} onChange={setRole} className={INPUT} options={[{ value: 'viewer', label: 'Viewer (read only)' }, { value: 'editor', label: 'Editor (changes only chosen sections)' }, { value: 'admin', label: 'Admin (can change everything)' }]} />
      </div>
      {role === 'editor' && (
        <div className="sm:col-span-2">
          <SectionPicker value={sections} onChange={setSections} />
        </div>
      )}
      <div className="sm:col-span-2">
        <label htmlFor={`${uid}-pw`} className={LABEL}>Temporary password<Req /></label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id={`${uid}-pw`}
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!errors.password}
            aria-describedby={`${errors.password ? `${uid}-pw-err ` : ''}${uid}-pw-hint`}
            className={`${INPUT} min-w-0 sm:flex-1`}
          />
          <div className="flex gap-2 [&>button]:flex-1 sm:[&>button]:flex-none">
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
        </div>
        <FieldError id={`${uid}-pw-err`} text={errors.password} />
        <p id={`${uid}-pw-hint`} className="mt-1.5 text-sm text-body">
          12 to 72 characters. Share the password privately; they can&apos;t change it themselves yet.
        </p>
      </div>
      {errors.form && (
        <div className="sm:col-span-2">
          <FieldError id={`${uid}-form-err`} text={errors.form} />
        </div>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className={`${BTN_PRIMARY} w-full disabled:opacity-70 sm:w-auto`}>
          {pending ? 'Adding…' : 'Add user'}
        </button>
      </div>
    </form>
  );
}
