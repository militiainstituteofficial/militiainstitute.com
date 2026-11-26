import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { Toaster } from 'sileo';
import { createClient } from '@/app/lib/supabase/server';
import AdminSidebar from '@/app/admin/(panel)/_components/AdminSidebar';
import AdminHeader from '@/app/admin/(panel)/_components/AdminHeader';
import AdminMobileNav, { AdminNavProvider } from '@/app/admin/(panel)/_components/AdminMobileNav';

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { data: admin } = data?.claims
    ? await supabase.from('admins').select('role').eq('user_id', data.claims.sub).maybeSingle()
    : { data: null };
  if (!admin) {
    await supabase.auth.signOut();
    redirect('/admin/login?denied=1');
  }

  return (
    <AdminNavProvider role={admin.role}>
      <div className="min-h-[100dvh] bg-lab text-ink flex flex-col lg:flex-row">
        <a
          href="#admin-main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-btn focus:bg-blue focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
        >
          Skip to content
        </a>
        <Toaster position="bottom-right" />
        <AdminSidebar email={String(data?.claims?.email ?? '')} role={admin.role} />
        <div className="flex-1 flex flex-col min-w-0">
          <AdminHeader />
          <main
            id="admin-main"
            tabIndex={-1}
            className="flex-1 p-4 sm:p-6 lg:p-8 pb-8 max-w-[1320px] w-full mx-auto focus:outline-none"
          >
            {children}
          </main>
        </div>
        <AdminMobileNav />
      </div>
    </AdminNavProvider>
  );
}
