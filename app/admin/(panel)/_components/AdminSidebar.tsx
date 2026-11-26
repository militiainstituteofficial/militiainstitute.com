import Image from 'next/image';
import Link from 'next/link';
import NavList from '@/app/admin/(panel)/_components/NavList';

export default function AdminSidebar() {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-[100dvh]">
      <div className="flex h-[var(--admin-header-h,4rem)] shrink-0 items-center gap-3 border-b border-line px-5">
        <Image src="/assets/logo.png" alt="Militia" width={105} height={28} sizes="105px" className="h-7 w-auto" />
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
          AS
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-ink">Abhishek Santhosh</div>
          <div className="truncate text-xs text-body">Admin access</div>
        </div>
        <Link
          href="/admin/login"
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-chip px-2 text-sm font-semibold text-blue transition-colors duration-200 hover:text-blue-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Sign out
        </Link>
      </div>
    </aside>
  );
}
