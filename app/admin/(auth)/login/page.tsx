import type { Metadata } from 'next';
import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import LoginForm from '@/app/admin/(auth)/login/_components/LoginForm';
import FieldError from '@/app/admin/(panel)/_components/ui/FieldError';
import { CARD, FOCUS } from '@/app/admin/(panel)/_components/ui/styles';

export const metadata: Metadata = {
  title: 'Sign in',
};

type SP = Promise<{ denied?: string }>;

// The sign-in card is prerendered; only the "no access" notice depends on the URL.
async function Denied({ searchParams }: { searchParams: SP }) {
  if ((await searchParams).denied !== '1') return null;
  return (
    <div className="mb-4 rounded-btn border border-error/30 bg-error-bg p-3">
      <FieldError text="This account has no admin access" className="mt-0" />
    </div>
  );
}

export default function AdminLoginPage({ searchParams }: { searchParams: SP }) {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-5 bg-lab px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-ink sm:px-6">
      <section aria-labelledby="admin-heading" className={`${CARD} w-full max-w-sm p-6 sm:max-w-md sm:p-8`}>
        <header className="mb-6">
          <div className="flex items-center gap-3">
            <Image src="/assets/logo-horizontal.svg" alt="Militia" width={106} height={28} unoptimized priority className="h-7 w-auto" />
            <span className="rounded-chip bg-mist px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-blue-deep">Admin</span>
          </div>
          <h1 id="admin-heading" className="mt-6 text-xl font-bold leading-tight text-ink">
            Sign in
          </h1>
          <p className="mt-1 text-sm text-body">Use your admin account to manage the site.</p>
        </header>

        <Suspense fallback={null}>
          <Denied searchParams={searchParams} />
        </Suspense>
        <LoginForm />
      </section>

      <Link
        href="/"
        className={`inline-flex min-h-[44px] items-center rounded-btn px-2 text-sm font-semibold text-body transition-colors duration-200 hover:text-ink ${FOCUS}`}
      >
        Back to site
      </Link>
    </main>
  );
}
