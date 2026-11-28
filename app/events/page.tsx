import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import IconSprite from '@/app/components/IconSprite';
import Topbar from '@/app/components/Topbar';
import Nav from '@/app/components/Nav';
import Footer from '@/app/components/Footer';
import FloatingWhatsApp from '@/app/components/FloatingWhatsApp';
import RevealObserver from '@/app/components/RevealObserver';
import Magnetic from '@/app/components/Magnetic';
import Icon from '@/app/components/Icon';
import DateBlock from '@/app/events/DateBlock';
import EventCard from '@/app/events/EventCard';
import TypeBadge from '@/app/events/TypeBadge';
import { askHref, eventTypes, type Event, past, registerHref, typeSlug, upcoming, youtubeEmbed } from '@/app/events/data';
import { H2, PrimaryButton, TextLink, Wrap } from '@/app/events/ui';

export const metadata: Metadata = {
  title: 'Events',
  description: 'Workshops, seminars and admission days at Militia, the mobile technician training institute in Mavelikara, Alappuzha.',
  alternates: { canonical: '/events' },
  openGraph: {
    type: 'website',
    siteName: 'Militia Smartphone Institute',
    title: 'Events | Militia Smartphone Institute',
    description: 'Workshops, seminars and admission days at Militia in Mavelikara, Alappuzha.',
    url: '/events',
    images: ['/assets/hero-lab.webp'],
  },
};

function Chip({ href, active, current = 'true', children }: { href: string; active: boolean; current?: 'true' | 'page'; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? current : undefined}
      className={`inline-flex min-h-11 items-center rounded-chip px-4 text-sm font-semibold transition-colors duration-300 ease-out-expo motion-reduce:transition-none ${active ? 'bg-navy text-white' : 'bg-mist text-blue-deep hover:bg-white hover:shadow-card'}`}
    >
      {children}
    </Link>
  );
}

function Featured({ event }: { event: Event }) {
  return (
    <div className="reveal grid overflow-hidden rounded-card border border-line bg-white shadow-card md:grid-cols-12">
      <div className="relative aspect-video overflow-hidden bg-navy md:col-span-7 md:aspect-auto md:min-h-96">
        <Image src={event.image.src} alt={event.image.alt} width={event.image.width} height={event.image.height} priority sizes="(max-width: 768px) 100vw, 680px" className="size-full object-cover" />
        <span className="absolute top-4 left-4"><TypeBadge>{event.type}</TypeBadge></span>
      </div>
      <div className="grid content-center gap-5 p-6 md:col-span-5 md:p-10">
        <div className="flex items-center gap-4">
          <DateBlock startDate={event.startDate} />
          <p className="grid text-sm leading-5 text-body">
            <span className="font-semibold text-ink">Next event</span>
            <span className="tabular-nums">{event.dateLabel}</span>
            <span className="tabular-nums">{event.timeLabel}</span>
          </p>
        </div>
        <h2 className="text-3xl leading-tight font-bold tracking-tight text-balance text-ink">{event.title}</h2>
        <p className="flex items-center gap-2 text-body"><Icon name="pin" className="text-lg text-blue" />{event.venue.name}, {event.venue.town}</p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          <PrimaryButton href={registerHref(event)} target="_blank" rel="noopener">Register on WhatsApp</PrimaryButton>
          <TextLink icon="arrow" href={`/events/${event.slug}`}>View details</TextLink>
        </div>
      </div>
    </div>
  );
}

function PastItem({ event: e }: { event: Event }) {
  const videos = e.videos.map(youtubeEmbed).filter((v) => v !== null);
  return (
    <li className="py-5">
      {/* relative only on the row, so the stretched link doesn't cover the media */}
      <div className="relative flex items-center gap-4">
        <DateBlock startDate={e.startDate} />
        <div className="grid text-sm leading-5 text-body">
          <Link href={`/events/${e.slug}`} className="text-base font-semibold text-ink after:absolute after:inset-0 after:content-[''] hover:text-blue-deep">{e.title}</Link>
          {e.dateShort} · {e.type}
        </div>
      </div>
      {e.summary && <p className="mt-3 max-w-prose text-body">{e.summary}</p>}
      {e.photos.length > 0 && (
        <ul className={`mt-3 grid max-w-3xl gap-2 ${e.photos.length > 1 ? 'grid-cols-2' : ''}`}>
          {e.photos.map((src, i) => (
            <li key={src} className={`relative overflow-hidden rounded-card bg-mist ${e.photos.length === 3 && i === 0 ? 'col-span-2' : ''} ${e.photos.length === 1 || (e.photos.length === 3 && i === 0) ? 'aspect-video' : 'aspect-[4/3]'}`}>
              <Image src={src} alt={`${e.title}, photo ${i + 1} of ${e.photos.length}`} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
            </li>
          ))}
        </ul>
      )}
      {videos.length > 0 && (
        <div className={`mt-3 grid max-w-3xl gap-3 ${videos.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {videos.map((src, i) => (
            <iframe
              key={src + i}
              src={src}
              title={`${e.title}, video ${i + 1}`}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="aspect-video w-full rounded-card border border-line bg-navy"
            />
          ))}
        </div>
      )}
    </li>
  );
}

type SP = Promise<{ type?: string | string[]; page?: string | string[] }>;

const PAST_PER_PAGE = 6;

// Filter is a URL search param (/events?type=workshop), read on the server: shareable, no client JS.
// Rendered per request in one pass rather than streamed: RevealObserver edits the cards' classes on load,
// and a Suspense boundary that hydrates after it would no longer match the server HTML.
export const instant = false;

export default async function EventsPage({ searchParams }: { searchParams: SP }) {
  const [{ type, page }, up, done] = await Promise.all([searchParams, upcoming(), past()]);
  return (
    <>
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      <Topbar />
      <Nav />
      <main id="main" data-place="event">
        <section aria-labelledby="events-title" className="pt-10 md:pt-16">
          <Wrap className="grid gap-4 md:grid-cols-12 md:items-end md:gap-12">
            <h1 id="events-title" className="split text-h2 text-balance text-ink md:col-span-6">Events at Militia</h1>
            <p className="reveal max-w-prose text-lead text-body md:col-span-6">Workshops, seminars and admission days at the institute in Mavelikara. Pick one and register on WhatsApp.</p>
          </Wrap>
        </section>
        <EventList type={type} page={page} up={up} done={done} />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <RevealObserver />
      <Magnetic />
    </>
  );
}

function EventList({ type, page, up, done: allDone }: { type?: string | string[]; page?: string | string[]; up: Event[]; done: Event[] }) {
  const active = eventTypes.find((t) => t.slug === type);
  const match = (e: Event) => !active || typeSlug(e.type) === active.slug;
  const [next, ...rest] = up.filter(match);
  const done = allDone.filter(match);
  const pages = Math.ceil(done.length / PAST_PER_PAGE);
  // Out-of-range or junk ?page= falls back to the nearest valid page.
  const current = Math.min(Math.max(1, Math.floor(Number(page)) || 1), Math.max(1, pages));
  const shown = done.slice((current - 1) * PAST_PER_PAGE, current * PAST_PER_PAGE);
  const pageHref = (n: number) => {
    const q = new URLSearchParams();
    if (active) q.set('type', active.slug);
    if (n > 1) q.set('page', String(n));
    return `/events${q.size ? `?${q}` : ''}#past-events`;
  };

  return (
    <>
      <div className="pt-8 pb-8">
          {eventTypes.length > 1 && (
            <Wrap>
              <nav aria-label="Filter by event type" className="flex flex-wrap gap-2">
                <Chip href="/events" active={!active}>All</Chip>
                {eventTypes.map((t) => <Chip key={t.slug} href={`/events?type=${t.slug}`} active={active?.slug === t.slug}>{t.label}</Chip>)}
              </nav>
            </Wrap>
          )}
      </div>

        {next ? (
          <section aria-label="Upcoming events" className="pb-sec-bot">
            <Wrap>
              <Featured event={next} />
              {rest.length > 0 && (
                // ponytail: no pagination; add it past about 30 events
                <ul className="reveal-group mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((e) => <EventCard key={e.slug} event={e} />)}
                </ul>
              )}
            </Wrap>
          </section>
        ) : (
          <section aria-labelledby="empty-title" className="pb-sec-bot">
            <Wrap>
              <div className="reveal grid gap-6 rounded-card bg-lab p-8 md:grid-cols-12 md:items-center md:p-16">
                <div className="md:col-span-7">
                  <H2 id="empty-title">{active ? `No ${active.label.toLowerCase()} events are scheduled right now` : 'No events are scheduled right now'}</H2>
                  <p className="mt-4 max-w-prose text-lead text-body">New dates are announced here first. Message us on WhatsApp and we will tell you about the next batch.</p>
                </div>
                <div className="md:col-span-5 md:justify-self-end">
                  <PrimaryButton href={askHref} target="_blank" rel="noopener">Ask about the next batch</PrimaryButton>
                </div>
              </div>
            </Wrap>
          </section>
        )}

        {done.length > 0 && (
          <section id="past-events" aria-labelledby="past-title" className="scroll-mt-24 bg-lab pt-10 pb-sec-bot">
            <Wrap>
              <h2 id="past-title" className="text-lg font-semibold text-ink">Past events ({done.length})</h2>
              <ul className="mt-4 divide-y divide-line">
                {shown.map((e) => <PastItem key={e.slug} event={e} />)}
              </ul>
              {pages > 1 && (
                <nav aria-label="Past events pages" className="mt-6 flex flex-wrap items-center gap-2">
                  {current > 1 && <Chip href={pageHref(current - 1)} active={false}>Previous</Chip>}
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <Chip key={n} href={pageHref(n)} active={n === current} current="page">{n}</Chip>
                  ))}
                  {current < pages && <Chip href={pageHref(current + 1)} active={false}>Next</Chip>}
                </nav>
              )}
            </Wrap>
          </section>
        )}
    </>
  );
}
