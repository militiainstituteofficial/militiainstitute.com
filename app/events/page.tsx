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
import { askHref, eventTypes, type Event, past, registerHref, typeSlug, upcoming } from '@/app/events/data';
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

function Chip({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'true' : undefined}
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

type SP = Promise<{ type?: string | string[] }>;

// Filter is a URL search param (/events?type=workshop), read on the server: shareable, no client JS.
// Rendered per request in one pass rather than streamed: RevealObserver edits the cards' classes on load,
// and a Suspense boundary that hydrates after it would no longer match the server HTML.
export const instant = false;

export default async function EventsPage({ searchParams }: { searchParams: SP }) {
  const [{ type }, up, done] = await Promise.all([searchParams, upcoming(), past()]);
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
        <EventList type={type} up={up} done={done} />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <RevealObserver />
      <Magnetic />
    </>
  );
}

function EventList({ type, up, done: allDone }: { type?: string | string[]; up: Event[]; done: Event[] }) {
  const active = eventTypes.find((t) => t.slug === type);
  const match = (e: Event) => !active || typeSlug(e.type) === active.slug;
  const [next, ...rest] = up.filter(match);
  const done = allDone.filter(match);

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
          <section aria-label="Past events" className="bg-lab pt-10 pb-sec-bot">
            <Wrap>
              <details className="group">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-lg font-semibold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                  Past events ({done.length})
                  <Icon name="arrow" className="text-lg text-blue motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo group-open:rotate-90" />
                </summary>
                <ul className="mt-4 divide-y divide-line">
                  {done.map((e) => (
                    <li key={e.slug} className="relative flex items-center gap-4 py-3">
                      <DateBlock startDate={e.startDate} />
                      <div className="grid text-sm leading-5 text-body">
                        <Link href={`/events/${e.slug}`} className="text-base font-semibold text-ink after:absolute after:inset-0 after:content-[''] hover:text-blue-deep">{e.title}</Link>
                        {e.type} · {e.venue.town}
                      </div>
                    </li>
                  ))}
                </ul>
              </details>
            </Wrap>
          </section>
        )}
    </>
  );
}
