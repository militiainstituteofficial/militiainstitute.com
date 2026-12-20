import Image from 'next/image';
import SignOutButton from '@/app/admin/(panel)/_components/SignOutButton';
import { ROLE_LABELS, type Role } from '@/app/admin/(panel)/_data/constants';

/** Logo + "Admin" label. Height follows the header so the two borders line up on desktop. */
export function SidebarBrand() {
  return (
    <div className="flex items-center gap-3">
      <Image src="/assets/logo-horizontal.svg" alt="Militia" width={106} height={28} unoptimized loading="eager" className="h-7 w-auto" />
      <span className="rounded-chip bg-mist px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.08em] text-blue-deep">Admin</span>
    </div>
  );
}

/** Avatar initial, truncated email, role badge and sign out. Shared by the sidebar and the mobile drawer. */
export function SidebarUser({ email, role }: { email: string; role: Role }) {
  return (
    <div className="shrink-0 border-t border-line p-3">
      <div className="rounded-card border border-line bg-lab p-2">
        <div className="flex items-center gap-3 p-1.5 pb-2.5">
          <div
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-btn bg-blue text-sm font-semibold text-white"
          >
            {(email[0] ?? '?').toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-ink" title={email}>{email}</div>
            <span className="mt-0.5 inline-block rounded-chip bg-mist px-1.5 text-xs font-semibold text-blue-deep">{ROLE_LABELS[role]}</span>
          </div>
        </div>
        <SignOutButton />
      </div>
    </div>
  );
}
