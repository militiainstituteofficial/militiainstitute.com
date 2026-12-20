import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/server';
import { getPanelUser } from '@/app/admin/(panel)/_data/auth';
import AdminSidebar from '@/app/admin/(panel)/_components/AdminSidebar';
import AdminHeader from '@/app/admin/(panel)/_components/AdminHeader';
import AdminMobileNav, { AdminNavProvider } from '@/app/admin/(panel)/_components/AdminMobileNav';
import TopLoader from '@/app/admin/(panel)/_components/TopLoader';
import LiveRefresh from '@/app/admin/(panel)/_components/LiveRefresh';
import { PanelMain, PendingProvider } from '@/app/admin/(panel)/_components/PanelPending';

// Every panel page is per-user and checks the session first, so a static shell has nothing to show: let it block.
export const instant = false;

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const admin = await getPanelUser();
  if (!admin) {
    await (await createClient()).auth.signOut();
    redirect('/admin/login?denied=1');
  }

  return (
    <AdminNavProvider role={admin.role} sections={admin.sections} email={admin.email}>
      <div className="min-h-[100dvh] bg-lab text-ink flex flex-col lg:flex-row">
        <a
          href="#admin-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-btn focus:bg-blue focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Skip to content
        </a>
        <AdminSidebar email={admin.email} role={admin.role} />
        <div className="flex-1 flex flex-col min-w-0">
          <PendingProvider>
            <TopLoader />
            <AdminHeader />
            <PanelMain>{children}</PanelMain>
          </PendingProvider>
        </div>
        <AdminMobileNav />
        <LiveRefresh />
      </div>
    </AdminNavProvider>
  );
}
