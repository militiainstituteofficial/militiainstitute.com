import type { Metadata } from 'next';
import Link from 'next/link';
import { FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import { createClient } from '@/app/lib/supabase/server';
import { testimonialPhotoUrl } from '@/app/lib/testimonials';
import TestimonialManager from '@/app/admin/(panel)/testimonials/TestimonialManager';
import VideoManager from '@/app/admin/(panel)/testimonials/VideoManager';
import { readVideoTestimonials } from '@/app/lib/videoTestimonials';

export const metadata: Metadata = { title: 'Testimonials' };

// Tabs are links (?tab=videos), as on the events page: shareable and kept on reload.
// Every testimonial and video testimonial, hidden ones included, read fresh rather than through the public cache.
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const tab = (await searchParams).tab === 'videos' ? 'videos' : 'written';
  const supabase = await createClient();
  const [{ data }, videos] = await Promise.all([
    supabase.from('testimonials').select('id, name, role, body, rating, featured, published, photo_path').order('position').order('created_at'),
    readVideoTestimonials().catch((e) => { console.error('video testimonials read failed', e); return null; }),
  ]);
  const tabs = [
    { key: 'written', label: 'Written', count: data?.length ?? 0, href: '/admin/testimonials' },
    { key: 'videos', label: 'Videos', count: videos?.length ?? 0, href: '/admin/testimonials?tab=videos' },
  ];
  return (
    <div className="space-y-6">
      <nav aria-label="Testimonial types" className="flex gap-1 border-b border-line">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            aria-current={tab === t.key ? 'page' : undefined}
            className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition-colors ${FOCUS} ${tab === t.key ? 'border-blue text-blue-deep' : 'border-transparent text-body hover:text-ink'}`}
          >
            {t.label}
            <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${tab === t.key ? 'bg-mist text-blue-deep' : 'bg-lab text-body'}`}>{t.count}</span>
          </Link>
        ))}
      </nav>
      {tab === 'videos'
        ? <VideoManager rows={videos ?? []} failed={!videos} />
        : <TestimonialManager rows={(data ?? []).map(({ photo_path, ...r }) => ({ ...r, photo: photo_path ? testimonialPhotoUrl(photo_path) : null }))} />}
    </div>
  );
}
