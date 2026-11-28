import { cacheLife, cacheTag } from 'next/cache';
import { anon } from '@/app/lib/supabase/anon';
// Event data. Unknown facts stay in [brackets] until the client confirms them.
// Events come from the admin (Supabase `event_listings` table). Code events can still be added with ev({...}) in `events` below.
// startDate / endDate: ISO with +05:30 (e.g. '2026-12-05T10:00:00+05:30'). While null the event is treated as
// upcoming, sorts last, and renders no JSON-LD, no "Add to calendar" link and no .ics file.
// price: number in INR once confirmed (0 for free), else null.


export type EventImage = { src: string; width: number; height: number; alt: string };
export type Venue = { name: string; address: string; town: string; landmark: string };
export type AgendaItem = { time: string; title: string; text: string };
export type Faq = { q: string; a: string };
export type EventType = 'Workshop' | 'Seminar' | 'Admission day';
export type Audience = { icon: string; title: string; text: string };

export type Event = {
  slug: string;
  title: string;
  type: EventType;
  summary: string;
  venue: Venue;
  /** ISO with +05:30, or null while the date is unknown. */
  startDate: string | null;
  endDate: string | null;
  dateLabel: string;
  dateShort: string;
  timeLabel: string;
  duration: string;
  /** INR; 0 for free, null while unconfirmed. */
  price: number | null;
  feeLabel: string;
  seatsLabel: string;
  trainer: string;
  image: EventImage;
  outcomes: string[];
  agenda: AgendaItem[];
  audience: Audience[];
  about: string[];
  institutePhoto: EventImage;
  faq: Faq[];
  /** Photo URLs (up to 4) and YouTube links (up to 4), shown in the past events list. */
  photos: string[];
  videos: string[];
};

type Required_ = 'slug' | 'title' | 'type' | 'summary' | 'image' | 'dateLabel';
/** What `ev()` takes: the identity fields plus any overrides of the shared defaults. */
type EventInput = Pick<Event, Required_> & Partial<Omit<Event, Required_>>;

const venue: Venue = {
  name: 'Militia Smartphone Institute',
  address: '1st Floor, Palamootil Golden Complex, Pulimoodu Jn., Mavelikara', // same address as Footer and Topbar
  town: 'Mavelikara, Alappuzha',
  landmark: '[Landmark directions]',
};

// Shared by every event so they are not repeated.
const defaults: Omit<Event, 'slug' | 'title' | 'type' | 'summary' | 'image'> = {
  venue,
  startDate: null,
  endDate: null,
  dateLabel: '[Weekday, DD Month YYYY]',
  dateShort: '[Date]',
  timeLabel: '[10:00 am – 1:00 pm IST]',
  duration: '[Duration]',
  price: null,
  feeLabel: '[Free / ₹ fee]',
  seatsLabel: '[Limited seats]',
  trainer: '[Trainer name]',
  outcomes: ['[Outcome 1]', '[Outcome 2]', '[Outcome 3]', '[Outcome 4]'],
  agenda: [
    { time: '[10:00]', title: '[Welcome]', text: '[Short description]' },
    { time: '[10:15]', title: '[Agenda item 2]', text: '[Short description]' },
    { time: '[11:15]', title: '[Agenda item 3]', text: '[Short description]' },
    { time: '[12:15]', title: '[Questions and close]', text: '[Short description]' },
  ],
  audience: [
    { icon: 'wrench', title: 'Aspiring technicians', text: 'Anyone who wants to build a career in smartphone repair.' },
    { icon: 'cap', title: 'Students', text: 'Students weighing the Diploma, Advanced Diploma and Master Diploma in Smart Phone Engg.' },
    { icon: 'users', title: 'Parents', text: 'Parents who are helping a young person choose a career path.' },
  ],
  about: [
    'Militia is a mobile technician training institute with its own working phone service centre in Mavelikara, Alappuzha. Students learn chip-level smartphone repair from working technicians, on real devices.',
    'Trainers bring experience from smartphone companies, and classes run in a lab with modern equipment for hardware and software.',
  ],
  institutePhoto: { src: '/assets/hero-institution.webp', width: 1600, height: 900, alt: 'Militia institute reception with the illuminated Militia logo' },
  photos: [],
  videos: [],
  faq: [
    { q: 'What is the fee?', a: '[Fee details]' },
    { q: 'Who can attend, and is a qualification needed?', a: '[Qualification details]' },
    { q: 'What should I bring?', a: '[What to bring]' },
    { q: 'Can parents attend?', a: 'Yes, parents are welcome.' },
    { q: 'Is it free to attend?', a: '[Free / paid]' },
    { q: 'How do I register?', a: 'Use the Register on WhatsApp button on this page. It opens WhatsApp with a message ready to send. You can also call +91 95626 60320.' },
  ],
};

// dateShort ("12 December 2026") is derived from dateLabel ("Saturday, 12 December 2026").
const ev = (o: EventInput): Event => ({ ...defaults, seatsLabel: 'Limited seats', dateShort: o.dateLabel.split(', ')[1], ...o });

// Add events here as ev({ slug, title, type, summary, image, dateLabel, startDate, endDate, ... }).
// JSON-LD, the sitemap and .ics files render from these.
export const events: Event[] = [];

export const typeSlug = (type: string) => type.toLowerCase().replace(/\s+/g, '-');
export const EVENT_TYPES: EventType[] = ['Workshop', 'Seminar', 'Admission day'];
export const eventTypes = EVENT_TYPES.map((label) => ({ label, slug: typeSlug(label) }));

/** Cache tag for event reads; the admin actions call updateTag(EVENTS_TAG). */
export const EVENTS_TAG = 'events';
export const EVENT_PHOTO_BUCKET = 'event-photos';
export const eventPhotoUrl = (path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${EVENT_PHOTO_BUCKET}/${path}`;

export type EventRow = {
  id: string; slug: string; title: string; type: EventType; event_date: string; start_time: string | null; end_time: string | null;
  fee_label: string; summary: string; photos: string[]; videos: string[];
};
export const EVENT_COLUMNS = 'id, slug, title, type, event_date, start_time, end_time, fee_label, summary, photos, videos';

const fallbackImage: EventImage = { src: '/assets/hero-lab.webp', width: 1600, height: 900, alt: 'Militia training lab with workbenches and microscopes' };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "14:30:00" → "2:30 pm" */
const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
// Generic FAQ answers only: the bracketed placeholders in `defaults` must not reach admin-made events.
const realFaq = defaults.faq.filter((f) => !f.a.startsWith('['));

/** An admin-made row as an Event. Without a start time the event starts at midnight IST and shows "Time to be announced". */
export function fromRow(r: EventRow): Event {
  const [y, m, d] = r.event_date.split('-').map(Number);
  const at = (t: string) => `${r.event_date}T${t.slice(0, 5)}:00+05:30`;
  const startDate = at(r.start_time ?? '00:00');
  const endDate = r.start_time && r.end_time ? at(r.end_time) : null;
  const weekday = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
  const dateShort = `${d} ${MONTHS[m - 1]} ${y}`;
  const hours = endDate ? (Date.parse(endDate) - Date.parse(startDate)) / 3600e3 : 0;
  const photos = r.photos.map(eventPhotoUrl);
  return {
    ...defaults,
    slug: r.slug, title: r.title, type: r.type, summary: r.summary,
    startDate, endDate, dateShort, dateLabel: `${weekday}, ${dateShort}`,
    timeLabel: r.start_time ? `${clock(r.start_time)}${endDate ? ` – ${clock(r.end_time!)}` : ''} IST` : 'Time to be announced',
    duration: hours > 0 ? `${Math.round(hours * 2) / 2} ${hours === 1 ? 'hour' : 'hours'}` : 'To be announced',
    feeLabel: r.fee_label || 'Free', price: /^free$/i.test(r.fee_label || 'Free') ? 0 : null,
    seatsLabel: 'Limited seats', trainer: '', outcomes: [], agenda: [], faq: realFaq,
    image: photos[0] ? { src: photos[0], width: 1600, height: 900, alt: r.title } : fallbackImage,
    photos, videos: r.videos,
  };
}

const ts = (e: Event) => new Date(e.startDate ?? 0).getTime();

// Code events plus admin events, split into upcoming (not yet started or undated: soonest first, undated last)
// and past (most recent first). Cached for an hour: "now" is read once per hour rather than per request,
// so pages can still be prerendered. Throws on a failed read so the failure is not cached.
async function split(withDb: boolean) {
  'use cache';
  cacheTag(EVENTS_TAG);
  cacheLife('hours');
  let all = events;
  if (withDb) {
    const { data, error } = await anon.from('event_listings').select(EVENT_COLUMNS);
    // PGRST205: table not created yet (supabase/events.sql not run). That means "none", not a failure.
    if (error && error.code !== 'PGRST205') throw new Error(error.message);
    all = [...events, ...((data ?? []) as EventRow[]).map(fromRow)];
  }
  const now = Date.now();
  return {
    up: all.filter((e) => !e.startDate || ts(e) >= now).sort((a, b) => (a.startDate ? (b.startDate ? ts(a) - ts(b) : -1) : b.startDate ? 1 : 0)),
    done: all.filter((e) => e.startDate && ts(e) < now).sort((a, b) => ts(b) - ts(a)),
  };
}
/** A failed read keeps the code events rather than breaking the events pages. */
async function lists() {
  try { return await split(true); } catch (e) { console.error('events read failed', e); return split(false); }
}

export const upcoming = async () => (await lists()).up;
export const past = async () => (await lists()).done;
export const allEvents = async () => { const { up, done } = await lists(); return [...up, ...done]; };
export const getEvent = async (slug: string) => (await allEvents()).find((e) => e.slug === slug);

// Embed URL for a YouTube link, or null if it isn't one (bad links render nothing rather than a broken frame).
export function youtubeEmbed(link?: string) {
  if (!link) return null;
  try {
    const u = new URL(link);
    const host = u.hostname.replace(/^(www\.|m\.)/, '');
    const id = host === 'youtu.be' ? u.pathname.slice(1)
      : host === 'youtube.com' ? (u.searchParams.get('v') ?? u.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1])
      : null;
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

const tz = 'Asia/Kolkata';
// Day number and short month for the date block; placeholders while the date is unknown.
export function dayMonth(startDate: string | null) {
  if (!startDate) return { day: '[DD]', month: '[Mon]' };
  const d = new Date(startDate);
  return {
    day: d.toLocaleString('en-IN', { day: 'numeric', timeZone: tz }),
    month: d.toLocaleString('en-IN', { month: 'short', timeZone: tz }),
  };
}

export const registerHref = (e: Event) => `https://wa.me/919562660320?text=${encodeURIComponent(`Hi, I'd like to register for ${e.title} on ${e.dateShort}. Name: `)}`;
export const askHref = `https://wa.me/919562660320?text=${encodeURIComponent("Hi, I'd like to know about the next batch and upcoming events.")}`;
export const mapsHref = (e: Event) => `https://maps.google.com/?q=${encodeURIComponent(`${e.venue.name}, ${e.venue.address}`)}`;

// EducationEvent structured data; null until a real startDate exists.
export function eventJsonLd(e: Event, pageUrl: string, imageUrl: string) {
  if (!e.startDate) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationEvent',
    name: e.title,
    description: e.summary,
    startDate: e.startDate,
    endDate: e.endDate || undefined,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: e.venue.name,
      address: { '@type': 'PostalAddress', streetAddress: e.venue.address, addressLocality: 'Mavelikara', addressRegion: 'Kerala', addressCountry: 'IN' },
    },
    image: imageUrl,
    offers: { '@type': 'Offer', price: e.price ?? 0, priceCurrency: 'INR', availability: 'https://schema.org/InStock', url: pageUrl },
    organizer: { '@type': 'EducationalOrganization', name: 'Militia Smartphone Institute', url: 'https://www.militiainstitute.com' },
  };
}
