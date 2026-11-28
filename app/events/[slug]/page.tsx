import type { Metadata } from 'next';
import IconSprite from '@/app/components/IconSprite';
import Topbar from '@/app/components/Topbar';
import Nav from '@/app/components/Nav';
import Footer from '@/app/components/Footer';
import FloatingWhatsApp from '@/app/components/FloatingWhatsApp';
import RevealObserver from '@/app/components/RevealObserver';
import Magnetic from '@/app/components/Magnetic';
import Icon from '@/app/components/Icon';
import StickyRegister from '@/app/events/StickyRegister';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EventCard from '@/app/events/EventCard';
import { allEvents, getEvent, upcoming, registerHref, mapsHref, eventJsonLd, type AgendaItem, type Faq as FaqItem } from '@/app/events/data';
import { Fact, H2, IconTile, Photo, PrimaryButton, Section, TextLink, Wrap } from '@/app/events/ui';

const SITE = 'https://www.militiainstitute.com';

type Props = { params: Promise<{ slug: string }> };

// Cache Components needs at least one param; the placeholder slug 404s.
export const generateStaticParams = async () => { const all = await allEvents(); return all.length ? all.map((e) => ({ slug: e.slug })) : [{ slug: '_' }]; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return {};
  return {
    title: event.title,
    description: `${event.summary} Register on WhatsApp for ${event.title}.`,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      type: 'website',
      siteName: 'Militia Smartphone Institute',
      title: `${event.title} | Militia Smartphone Institute`,
      description: event.summary,
      url: `/events/${event.slug}`,
      images: [event.image.src],
    },
  };
}

// Leading chevron-free FAQ row: native <details>, height animates via ::details-content where supported.
const faqBox = 'group border-b border-line [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-clip [&::details-content]:transition-[height,content-visibility] [&::details-content]:duration-300 [&::details-content]:ease-out-expo [&::details-content]:transition-discrete open:[&::details-content]:h-auto motion-reduce:[&::details-content]:transition-none';

function Faq({ q, a }: FaqItem) {
  return (
    <details className={faqBox}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 text-lg font-semibold text-ink transition-colors duration-300 ease-out-expo marker:content-none hover:text-blue-deep motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
        {q}
        <Icon name="arrow" className="text-xl text-blue motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo group-open:rotate-90" />
      </summary>
      <p className="max-w-prose pb-5 leading-relaxed text-body">{a}</p>
    </details>
  );
}

function AgendaRow({ time, title, text }: AgendaItem) {
  return (
    <li className="reveal">
      <div className="flex gap-6 rounded-btn border-b border-line px-4 py-5 transition-colors duration-300 ease-out-expo hover:bg-mist active:bg-mist motion-reduce:transition-none">
        <span className="w-16 flex-none font-semibold text-blue-deep tabular-nums">{time}</span>
        <span className="grid gap-1">
          <h3 className="text-xl leading-6 font-semibold text-ink">{title}</h3>
          <span className="text-body">{text}</span>
        </span>
      </div>
    </li>
  );
}

export default async function EventPage({ params }: Props) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();
  const more = (await upcoming()).filter((e) => e.slug !== event.slug).slice(0, 3);
  const ld = eventJsonLd(event, `${SITE}/events/${event.slug}`, event.image.src.startsWith('http') ? event.image.src : `${SITE}${event.image.src}`);
  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />}
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      <Topbar />
      <Nav />
      <main id="main" data-place="event">
        {/* Hero: asymmetric split, copy left, photo right */}
        <section aria-labelledby="event-title" className="pt-6 pb-sec-top md:pt-10">
          <Wrap>
            <Link href="/events" className="group mb-6 inline-flex min-h-11 items-center gap-2 text-base font-semibold text-navy transition-colors duration-300 ease-out-expo hover:text-blue-deep motion-reduce:transition-none md:mb-8">
              <Icon name="arrow" className="rotate-180 text-lg text-blue motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-spring motion-safe:group-hover:-translate-x-1" />
              All events
            </Link>
          </Wrap>
          <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-12">
            <div className="md:col-span-7">
              <h1 id="event-title" className="split text-display text-balance text-ink">{event.title}</h1>
              <p className="reveal mt-5 max-w-prose text-lead text-body">{event.summary}</p>
              <ul className="reveal mt-8 grid gap-5">
                <Fact icon="cal" label="Date and time">
                  {event.dateLabel} · {event.timeLabel}
                  {event.startDate && (
                    <a className="ml-3 text-sm text-blue underline underline-offset-4 hover:text-blue-deep" href={`/events/${event.slug}/event.ics`} download>Add to calendar</a>
                  )}
                </Fact>
                <Fact icon="pin" label="Venue">{event.venue.name}, {event.venue.town}</Fact>
                <Fact icon="award" label="Fee">{event.feeLabel}</Fact>
                <Fact icon="users" label="Seats">{event.seatsLabel}</Fact>
              </ul>
              <div id="hero-cta" className="reveal mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
                <PrimaryButton href={registerHref(event)} target="_blank" rel="noopener">Register on WhatsApp</PrimaryButton>
                <TextLink icon="phone" href="tel:+919562660320">or call +91 95626 60320</TextLink>
              </div>
              <p className="reveal mt-3 text-sm leading-5 text-body">Opens WhatsApp with your details prefilled</p>
            </div>
            <Photo photo={event.image} badge={event.type} priority sizes="(max-width: 768px) 100vw, 480px" className="aspect-4/3 md:col-span-5 md:aspect-4/5" />
          </Wrap>
        </section>

        {/* Quick facts */}
        <Wrap>
          <ul aria-label="Quick facts" className="reveal grid gap-6 rounded-card border border-line bg-white p-6 shadow-card sm:grid-cols-2 md:p-8 lg:grid-cols-3">
            <Fact icon="cal" label="Date">{event.dateLabel}</Fact>
            <Fact icon="clock" label="Time">{event.timeLabel}</Fact>
            <Fact icon="pin" label="Venue">{event.venue.name}</Fact>
            <Fact icon="refresh" label="Duration">{event.duration}</Fact>
            <Fact icon="award" label="Fee">{event.feeLabel}</Fact>
            <Fact icon="users" label="Who it’s for">Students, aspiring technicians and parents</Fact>
          </ul>
        </Wrap>

        {/* Who it's for + what you'll learn */}
        <Section aria-labelledby="who-title">
          <Wrap className="grid gap-12 md:grid-cols-12 md:gap-16">
            <div className="md:col-span-7">
              <H2 id="who-title">Who it’s for</H2>
              <ul className="reveal mt-8 divide-y divide-line rounded-card border border-line bg-white shadow-card">
                {event.audience.map((a) => (
                  <li key={a.title} className="flex items-start gap-4 p-6">
                    <IconTile name={a.icon} />
                    <span className="grid gap-1">
                      <h3 className="text-xl leading-6 font-semibold text-ink">{a.title}</h3>
                      <span className="text-body">{a.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            {event.outcomes.length > 0 && <div className="md:col-span-5">
              <H2>What you’ll learn</H2>
              <ul className="mt-8 grid gap-4">
                {event.outcomes.map((o) => (
                  <li key={o} className="reveal flex items-center gap-3 text-lg text-ink">
                    <Icon name="check" className="text-2xl text-blue" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>}
          </Wrap>
        </Section>

        {/* Agenda */}
        {event.agenda.length > 0 && <Section className="bg-lab" aria-labelledby="agenda-title">
          <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
            <H2 id="agenda-title" className="md:col-span-5">Agenda</H2>
            <ol className="reveal-group md:col-span-7">
              {event.agenda.map((a) => <AgendaRow key={a.title} {...a} />)}
            </ol>
          </Wrap>
        </Section>}

        {/* Trainers and the institute */}
        <Section aria-labelledby="inst-title">
          <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-16">
            <Photo photo={event.institutePhoto} badge="Training" sizes="(max-width: 768px) 100vw, 520px" className="aspect-4/3 md:col-span-5" />
            <div className="md:col-span-7">
              <H2 id="inst-title">Learn from working technicians</H2>
              <div className="reveal mt-6 grid max-w-prose gap-4 text-lead text-body">
                {event.about.map((p) => <p key={p}>{p}</p>)}
              </div>
              {event.trainer && <p className="reveal mt-6 font-semibold text-ink">Trainer: {event.trainer}</p>}
            </div>
          </Wrap>
        </Section>

        {/* Location */}
        <Section className="bg-lab" aria-labelledby="loc-title">
          <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
            <H2 id="loc-title" className="md:col-span-5">Location</H2>
            <div className="reveal grid gap-5 md:col-span-7">
              <div className="flex items-start gap-4">
                <IconTile name="pin" />
                <address className="grid gap-1 not-italic">
                  <strong className="text-xl leading-6 font-semibold text-ink">{event.venue.name}</strong>
                  <span className="text-body">{event.venue.address}, Alappuzha</span>
                </address>
              </div>
              <p className="text-body">{event.venue.landmark}</p>
              <div><TextLink icon="pin" href={mapsHref(event)} target="_blank" rel="noopener">Open in Google Maps</TextLink></div>
            </div>
          </Wrap>
        </Section>

        {/* FAQ */}
        <Section aria-labelledby="faq-title">
          <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
            <H2 id="faq-title" className="md:col-span-5">Questions</H2>
            <div className="reveal border-t border-line md:col-span-7">
              {event.faq.map((f) => <Faq key={f.q} {...f} />)}
            </div>
          </Wrap>
        </Section>

        {/* Closing CTA */}
        <section id="final-cta" aria-labelledby="cta-title" className="pb-sec-top">
          <Wrap>
            <div className="reveal relative flex transform-none flex-col gap-8 overflow-hidden rounded-card bg-navy p-8 text-white md:flex-row md:items-center md:justify-between md:gap-12 md:p-16">
              <span aria-hidden="true" className="pointer-events-none absolute -top-40 left-3/5 size-225 rounded-full bg-blue/35" />
              <div className="relative max-w-xl">
                <h2 id="cta-title" className="split text-h2 text-balance">Reserve your place at {event.title}</h2>
                <p className="mt-4 text-white/75">{event.dateLabel} · {event.timeLabel}. Register on WhatsApp, or call us and we will help.</p>
              </div>
              <div className="relative grid flex-none justify-items-start gap-2">
                <PrimaryButton href={registerHref(event)} target="_blank" rel="noopener" tone="white">Register on WhatsApp</PrimaryButton>
                <TextLink light icon="phone" href="tel:+919562660320">or call +91 95626 60320</TextLink>
              </div>
            </div>
          </Wrap>
        </section>
        {more.length > 0 && (
          <Section className="bg-lab" aria-labelledby="more-title">
            <Wrap>
              <H2 id="more-title">More events</H2>
              <ul className="reveal-group mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {more.map((e) => <EventCard key={e.slug} event={e} />)}
              </ul>
            </Wrap>
          </Section>
        )}
      </main>
      <div className="bg-lab pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <Footer />
      </div>
      <StickyRegister href={registerHref(event)} date={event.dateShort} />
      <FloatingWhatsApp />
      <RevealObserver />
      <Magnetic />
    </>
  );
}
