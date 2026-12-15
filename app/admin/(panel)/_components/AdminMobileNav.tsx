'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { signOut } from '@/app/admin/(panel)/_components/actions';
import NavList from '@/app/admin/(panel)/_components/NavList';
import { RoleCtx, type AdminRole } from '@/app/admin/(panel)/_components/RoleContext';
import { FOCUS } from '@/app/admin/(panel)/_components/ui/styles';

type NavCtx = {
  open: boolean;
  setOpen: (v: boolean) => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
};

const Ctx = createContext<NavCtx | null>(null);

function useNav() {
  const c = useContext(Ctx);
  if (!c) throw new Error('AdminNavProvider missing');
  return c;
}

export function AdminNavProvider({ role, sections, children }: { role: AdminRole; sections: string[]; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const value = useMemo(() => ({ open, setOpen, triggerRef }), [open]);
  const access = useMemo(() => ({ role, sections }), [role, sections]);
  return (
    <RoleCtx.Provider value={access}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </RoleCtx.Provider>
  );
}

export function MobileNavButton() {
  const { open, setOpen, triggerRef } = useNav();
  return (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Open menu"
      aria-expanded={open}
      aria-controls="admin-drawer"
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-btn border border-line bg-white text-ink transition-[transform,background-color] duration-200 hover:bg-lab active:scale-[0.98] motion-reduce:active:scale-100 lg:hidden ${FOCUS}`}
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
        <path d="M3 5.5h14M3 10h14M3 14.5h14" />
      </svg>
    </button>
  );
}

export default function AdminMobileNav() {
  const { open, setOpen, triggerRef } = useNav();
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const close = useCallback(() => setOpen(false), [setOpen]);

  // Focus in on open, back to the trigger on close; make the page behind inert.
  useEffect(() => {
    const main = document.getElementById('admin-main');
    if (open) {
      wasOpen.current = true;
      main?.setAttribute('inert', '');
      panelRef.current?.querySelector<HTMLElement>('a[href]')?.focus();
    } else {
      main?.removeAttribute('inert');
      if (wasOpen.current) {
        wasOpen.current = false;
        triggerRef.current?.focus();
      }
    }
    return () => main?.removeAttribute('inert');
  }, [open, triggerRef]);

  // Esc closes, Tab stays inside the drawer, desktop width closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close();
      if (e.key !== 'Tab') return;
      const els = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!els?.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMq = () => mq.matches && close();
    window.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMq);
    };
  }, [open, close]);

  return (
    <div className="lg:hidden">
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-navy/40 motion-safe:transition-opacity motion-safe:duration-200 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        ref={panelRef}
        id="admin-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Admin menu"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col border-r border-line bg-white motion-safe:transition-[transform,opacity,visibility] motion-safe:duration-200 ${
          open ? 'translate-x-0 opacity-100' : 'invisible -translate-x-full opacity-0'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-5 pr-3">
          <div className="flex items-center gap-3">
            <Image src="/assets/logo-horizontal.svg" alt="Militia" width={106} height={28} unoptimized className="h-7 w-auto" />
            <span className="text-sm font-medium text-body">Admin</span>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-btn text-ink transition-[transform,background-color] duration-200 hover:bg-lab active:scale-[0.98] motion-reduce:active:scale-100 ${FOCUS}`}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NavList onNavigate={close} label="Admin sections" />
        </div>
        <form action={signOut} className="border-t border-line p-3">
          <button
            type="submit"
            className={`inline-flex min-h-[44px] items-center rounded-chip px-2 text-sm font-semibold text-blue transition-colors duration-200 hover:text-blue-deep ${FOCUS}`}
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
