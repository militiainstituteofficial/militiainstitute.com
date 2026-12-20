'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/client';
import FieldError, { Req, RequiredNote, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import { BTN_PRIMARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { Icon } from '@/app/admin/(panel)/_components/NavIcon';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldError, setFieldError] = useState({ email: false, password: false });
  const [shake, setShake] = useState({ email: false, password: false });
  const [signingIn, setSigningIn] = useState(false);
  // Held until the navigation to /admin settles, so a stalled or redirected-back page does not leave the button stuck.
  const [navigating, startNav] = useTransition();
  const loading = signingIn || navigating;
  const shakeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(shakeTimer.current), []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError('');
    const emptyEmail = !email.trim();
    const badEmail = !emptyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const emptyPassword = !password;

    if (emptyEmail || badEmail || emptyPassword) {
      setFieldError({ email: emptyEmail || badEmail, password: emptyPassword });
      setShake({ email: emptyEmail || badEmail, password: emptyPassword });
      const msg =
        emptyEmail && emptyPassword
          ? 'Enter your email and password.'
          : emptyEmail
            ? 'Enter your email address.'
            : badEmail
              ? 'Enter a valid email address.'
              : 'Enter your password.';
      setError(msg);
      focusFirstInvalid(form);
      clearTimeout(shakeTimer.current);
      shakeTimer.current = setTimeout(() => setShake({ email: false, password: false }), 400);
      return;
    }

    setSigningIn(true);
    try {
      const { error: err } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
      if (err) {
        setError('Invalid email or password.');
        return;
      }
      startNav(() => {
        router.replace('/admin');
        router.refresh();
      });
    } catch {
      setError('Could not sign in. Check your connection and try again.');
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <RequiredNote />
      <div>
        <label htmlFor="admin-email" className={LABEL}>
          Email address<Req />
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={fieldError.email}
          aria-describedby={error && fieldError.email ? 'admin-error' : undefined}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError('');
            setFieldError((prev) => ({ ...prev, email: false }));
          }}
          placeholder="admin@militia.com"
          className={`${INPUT} min-h-[44px] ${shake.email ? 'motion-safe:animate-shake ' : ''}${fieldError.email ? 'border-error' : ''}`}
        />
      </div>

      <div>
        <label htmlFor="admin-password" className={LABEL}>
          Password<Req />
        </label>
        <div className={`relative ${shake.password ? 'motion-safe:animate-shake' : ''}`}>
          <input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            aria-invalid={fieldError.password}
            aria-describedby={error && fieldError.password ? 'admin-error' : undefined}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError('');
              setFieldError((prev) => ({ ...prev, password: false }));
            }}
            placeholder="••••••••"
            className={`${INPUT} min-h-[44px] pr-14 ${fieldError.password ? 'border-error' : ''}`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-btn text-body transition-colors duration-200 hover:bg-mist hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            <span className="relative flex size-5 items-center justify-center">
              <span className={`absolute flex transition-all duration-200 motion-reduce:transition-none ${showPassword ? 'scale-75 rotate-12 opacity-0' : 'scale-100 rotate-0 opacity-100'}`}>
                <Icon name="eye" />
              </span>
              <span className={`absolute flex transition-all duration-200 motion-reduce:transition-none ${showPassword ? 'scale-100 rotate-0 opacity-100' : 'scale-75 -rotate-12 opacity-0'}`}>
                <Icon name="eye-off" />
              </span>
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-btn border border-error/30 bg-error-bg p-3">
          <FieldError id="admin-error" text={error} className="mt-0" />
        </div>
      )}

      <button type="submit" disabled={loading} aria-busy={loading} className={`${BTN_PRIMARY} w-full disabled:opacity-70`}>
        {loading && (
          <svg className="size-4 motion-safe:animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        )}
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
