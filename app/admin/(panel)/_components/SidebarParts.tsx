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

/** Signed-in email + role, then sign out. Shared by the sidebar and the mobile drawer. */
export function SidebarUser({ email, role }: { email: string; role: Role }) {
  return (
    <div className="shrink-0 border-t border-line p-3">
      <p className="truncate px-3 pb-1 text-xs text-body" title={email}>{email} · {ROLE_LABELS[role]}</p>
      <SignOutButton />
    </div>
  );
}
