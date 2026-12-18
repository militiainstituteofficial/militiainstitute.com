import type { Role } from '@/app/admin/(panel)/_data/constants';
import NavList from '@/app/admin/(panel)/_components/NavList';
import { SidebarBrand, SidebarUser } from '@/app/admin/(panel)/_components/SidebarParts';

export default function AdminSidebar({ email, role }: { email: string; role: Role }) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-[100dvh]">
      <div className="flex h-[var(--admin-header-h,4rem)] shrink-0 items-center border-b border-line px-5">
        <SidebarBrand />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-color:var(--color-line)_transparent] [scrollbar-width:thin]">
        <NavList label="Admin sections" />
      </div>

      <SidebarUser email={email} role={role} />
    </aside>
  );
}
