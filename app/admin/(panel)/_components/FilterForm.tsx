'use client';

import type { FormEvent, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { usePanelPending } from '@/app/admin/(panel)/_components/PanelPending';

/** GET filter form. Works without JS; with JS it submits through a transition so the panel shows pending state. */
export default function FilterForm({ children, className }: { children: ReactNode; className?: string }) {
  const pathname = usePathname();
  const { replace } = usePanelPending();
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [k, v] of new FormData(e.currentTarget)) if (typeof v === 'string') params.append(k, v);
    replace(`${pathname}?${params.toString()}`);
  }
  return (
    <form method="get" action={pathname} onSubmit={onSubmit} className={className}>
      {children}
    </form>
  );
}
