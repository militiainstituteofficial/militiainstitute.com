'use client';

import { createContext, useContext, useMemo, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';

type Ctx = { pending: boolean; replace: (url: string) => void };
const PendingCtx = createContext<Ctx>({ pending: false, replace: () => {} });

/** One transition for same-route updates (range picker, GET filters), shared by header, forms and <main>. */
export function PendingProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const value = useMemo(() => ({ pending, replace: (url: string) => start(() => router.replace(url, { scroll: false })) }), [pending, router]);
  return <PendingCtx.Provider value={value}>{children}</PendingCtx.Provider>;
}

export const usePanelPending = () => useContext(PendingCtx);

/** Thin indeterminate bar on the bottom edge of the sticky header. Parent must be `relative`/`sticky`. */
export function PendingBar() {
  const { pending } = usePanelPending();
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 h-0.5 overflow-hidden transition-opacity duration-200 ${pending ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="h-full w-2/5 bg-blue motion-safe:animate-indeterminate" />
    </div>
  );
}

/** <main> that dims stale content while a same-route update is in flight. */
export function PanelMain({ children }: { children: ReactNode }) {
  const { pending } = usePanelPending();
  return (
    <main
      id="admin-main"
      tabIndex={-1}
      aria-busy={pending}
      className={`flex-1 p-4 sm:p-6 lg:p-8 pb-8 max-w-[1320px] w-full mx-auto focus:outline-none transition-opacity duration-200 ${pending ? 'opacity-60' : ''}`}
    >
      {children}
    </main>
  );
}
