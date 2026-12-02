import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import { createClient } from '@/app/lib/supabase/server';
import { istToday } from '@/app/admin/(panel)/_data/range';
import { EVENT_COLUMNS, eventPhotoUrl, type EventRow as DbRow } from '@/app/events/data';
import EventManager from '@/app/admin/(panel)/events/EventManager';

export const metadata: Metadata = { title: 'Events manager' };

const TABS = [{ key: 'upcoming', label: 'Upcoming' }, { key: 'past', label: 'Past' }] as const;

// Tabs are links (?tab=past): shareable and kept on reload. Events read fresh rather than through the public cache.
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const tab = (await searchParams).tab === 'past' ? 'past' : 'upcoming';
  await connection(); // "today" needs request time under cacheComponents
  const today = istToday();
  const supabase = await createClient();
  // Upcoming: today or later, soonest first. Past: before today, newest first.
  const q = supabase.from('event_listings').select(EVENT_COLUMNS);
  const { data } = await (tab === 'past' ? q.lt('event_date', today).order('event_date', { ascending: false }) : q.gte('event_date', today).order('event_date').order('start_time'));
  const rows = ((data ?? []) as DbRow[]).map((r) => ({
    id: r.id, slug: r.slug, title: r.title, type: r.type, date: r.event_date, start: r.start_time?.slice(0, 5) ?? '', end: r.end_time?.slice(0, 5) ?? '',
    fee: r.fee_label, summary: r.summary, videos: r.videos, photos: r.photos.map((path) => ({ path, url: eventPhotoUrl(path) })),
  }));
  return (
    <div className="space-y-6">
      <nav aria-label="Event lists" className="flex gap-1 border-b border-line">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === 'upcoming' ? '/admin/events' : '/admin/events?tab=past'}
            aria-current={tab === t.key ? 'page' : undefined}
            className={`-mb-px inline-flex min-h-11 items-center border-b-2 px-4 text-sm font-semibold transition-colors ${FOCUS} ${tab === t.key ? 'border-blue text-blue-deep' : 'border-transparent text-body hover:text-ink'}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <EventManager key={tab} tab={tab} rows={rows} />
    </div>
  );
}
