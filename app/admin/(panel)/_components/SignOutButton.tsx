'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { sileo } from 'sileo';
import { createClient } from '@/app/lib/supabase/client';
import { signOut } from '@/app/admin/(panel)/_components/actions';
import { FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import { Icon } from '@/app/admin/(panel)/_components/NavIcon';

/** Sign out with a loading → success/error toast. Without JS the form falls back to the server action. */
export default function SignOutButton() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  // Held until the login page settles, so the button cannot be pressed twice mid-navigation.
  const [navigating, startNav] = useTransition();
  const busy = signingOut || navigating;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setSigningOut(true);
    try {
      await sileo.promise(
        createClient().auth.signOut().then(({ error }) => { if (error) throw error; }),
        {
          loading: { title: 'Signing out…' },
          success: { title: 'Signed out' },
          error: { title: 'Could not sign out. Check your connection and try again.' },
        },
      );
      startNav(() => {
        router.replace('/admin/login');
        router.refresh();
      });
    } catch {
      // The error toast already told the user; stay on the page.
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <form action={signOut} onSubmit={onSubmit}>
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className={`flex min-h-11 w-full items-center gap-3 rounded-btn px-3 text-sm font-medium text-ink transition-colors duration-200 hover:bg-white hover:text-blue-deep disabled:opacity-60 lg:min-h-10 ${FOCUS}`}
      >
        <Icon name="sign-out" className="size-5 text-body" />
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
    </form>
  );
}
