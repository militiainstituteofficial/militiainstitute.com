'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/client';

// Tables the admin pages show. Not `events`: that is analytics (one row per page view). Publication setup: supabase/live_updates.sql.
const TABLES = ['leads', 'posts', 'event_listings', 'testimonials', 'gallery_photos', 'banners', 'admins', 'audit_log', 'app_settings'];

/** Refreshes the current admin page (and clears the client router cache) when another session changes data. */
export default function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    const db = createClient();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let missed = false;
    const onChange = () => {
      if (document.hidden) { missed = true; return; }
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 1500);
    };
    const onVisible = () => {
      if (document.hidden || !missed) return;
      missed = false;
      router.refresh();
    };
    const channel = db.channel('admin-live');
    for (const table of TABLES) channel.on('postgres_changes', { event: '*', schema: 'public', table }, onChange);
    channel.subscribe();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      db.removeChannel(channel);
    };
  }, [router]);
  return null;
}
