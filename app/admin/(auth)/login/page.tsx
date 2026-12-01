import type { Metadata } from 'next';
import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import LoginForm from '@/app/admin/(auth)/login/_components/LoginForm';

export const metadata: Metadata = {
  title: 'Sign in',
};

type SP = Promise<{ denied?: string }>;

// The sign-in card is prerendered; only the "no access" notice depends on the URL.
async function Denied({ searchParams }: { searchParams: SP }) {
  if ((await searchParams).denied !== '1') return null;
  return (
    <p role="alert" className="mb-4 text-sm font-medium text-red-700">
      This account has no admin access
    </p>
  );
}

export default function AdminLoginPage({ searchParams }: { searchParams: SP }) {
  return (
    <main className="min-h-[100dvh] bg-lab text-ink flex flex-col items-center justify-center gap-5 p-4 sm:p-6">
      <section
        aria-labelledby="admin-heading"
        className="w-full max-w-[420px] bg-white border border-line rounded-card p-6 sm:p-8"
      >
        <header className="mb-6">
          <Image src="/assets/logo-horizontal.svg" alt="Militia" width={151} height={40} unoptimized priority />
          <h1 id="admin-heading" className="mt-5 text-xl font-bold text-ink leading-tight">
            Militia Admin
          </h1>
          <p className="mt-1 text-sm text-body">Sign in to continue</p>
        </header>

        <Suspense fallback={null}>
          <Denied searchParams={searchParams} />
        </Suspense>
        <LoginForm />
      </section>

      <Link
        href="/"
        className="text-sm font-semibold text-body hover:text-ink underline decoration-transparent hover:decoration-current underline-offset-4 transition-[color,text-decoration-color] duration-200 rounded-btn focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue"
      >
        Back to site
      </Link>
    </main>
  );
}
