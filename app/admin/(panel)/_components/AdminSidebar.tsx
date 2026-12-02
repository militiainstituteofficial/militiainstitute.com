import Image from 'next/image';
import { signOut } from '@/app/admin/(panel)/_components/actions';
import { ROLE_LABELS, type Role } from '@/app/admin/(panel)/_data/constants';
import NavList from '@/app/admin/(panel)/_components/NavList';

export default function AdminSidebar({ email, role }: { email: string; role: Role }) {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-[100dvh]">
      <div className="flex h-[var(--admin-header-h,4rem)] shrink-0 items-center gap-3 border-b border-line px-5">
        <Image src="/assets/logo-horizontal.svg" alt="Militia" width={106} height={28} unoptimized loading="eager" className="h-7 w-auto" />
        <span className="text-sm font-medium text-body">Admin</span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <NavList label="Admin sections" />
      </div>

      <div className="flex items-center gap-3 border-t border-line p-4">
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-btn bg-mist text-sm font-semibold text-blue-deep"
        >
          {(email[0] ?? '?').toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-ink" title={email}>{email}</div>
          <div className="truncate text-xs text-body">{ROLE_LABELS[role]}</div>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-chip px-2 text-sm font-semibold text-blue transition-colors duration-200 hover:text-blue-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
