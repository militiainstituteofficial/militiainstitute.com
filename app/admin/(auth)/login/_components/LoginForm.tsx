'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/client';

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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const emptyEmail = !email.trim();
    const emptyPassword = !password;

    if (emptyEmail || emptyPassword) {
      setFieldError({ email: emptyEmail, password: emptyPassword });
      setShake({ email: emptyEmail, password: emptyPassword });
      const msg =
        emptyEmail && emptyPassword
          ? 'Enter your email and password.'
          : emptyEmail
            ? 'Enter your email address.'
            : 'Enter your password.';
      setError(msg);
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
      <div>
        <label htmlFor="admin-email" className="block text-sm font-semibold text-ink mb-1.5">
          Email address
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={fieldError.email}
          aria-describedby={error ? 'admin-error' : undefined}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError('');
            setFieldError((prev) => ({ ...prev, email: false }));
          }}
          placeholder="admin@militia.com"
          className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-btn bg-lab border text-base text-ink placeholder:text-muted focus:outline-none focus:border-blue focus:ring-2 focus:ring-blue/20 ${
            shake.email ? 'motion-safe:animate-shake ' : ''
          }${fieldError.email ? 'border-error ring-2 ring-error/20' : 'border-line'}`}
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="block text-sm font-semibold text-ink mb-1.5">
          Password
        </label>
        <div className={`relative ${shake.password ? 'motion-safe:animate-shake' : ''}`}>
          <input
            id="admin-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            aria-invalid={fieldError.password}
            aria-describedby={error ? 'admin-error' : undefined}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError('');
              setFieldError((prev) => ({ ...prev, password: false }));
            }}
            placeholder="••••••••"
            className={`w-full min-h-[48px] px-3.5 py-2.5 pr-16 rounded-btn bg-lab border text-base text-ink placeholder:text-muted focus:outline-none focus:border-blue focus:ring-2 focus:ring-blue/20 ${
              fieldError.password ? 'border-error ring-2 ring-error/20' : 'border-line'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-btn text-body hover:text-ink hover:bg-line/50 transition-all duration-200 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue"
          >
            <span className="relative w-5 h-5 flex items-center justify-center">
              <svg
                className={`w-5 h-5 absolute transition-all duration-200 ${showPassword ? 'opacity-0 scale-75 rotate-12' : 'opacity-100 scale-100 rotate-0'}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <svg
                className={`w-5 h-5 absolute transition-all duration-200 ${showPassword ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-75 -rotate-12'}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            </span>
          </button>
        </div>
      </div>

      {error && (
        <p id="admin-error" role="alert" className="flex items-start gap-2 text-sm font-medium text-error">
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <span>{error}</span>
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        aria-busy={loading}
        className="w-full min-h-[52px] px-4 py-2.5 rounded-btn bg-blue hover:bg-blue-deep disabled:opacity-60 text-white text-base font-semibold transition-[background-color,transform] duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue"
      >
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
