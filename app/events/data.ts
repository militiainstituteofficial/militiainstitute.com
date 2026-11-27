import { cacheLife } from 'next/cache';
// Event data. Unknown facts stay in [brackets] until the client confirms them.
// To add an event: append an object to `events` (copy one, spread `defaults`, change slug/title/type/image).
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
  faq: [
    { q: 'What is the fee?', a: '[Fee details]' },
    { q: 'Who can attend, and is a qualification needed?', a: '[Qualification details]' },
    { q: 'What should I bring?', a: '[What to bring]' },
    { q: 'Can parents attend?', a: 'Yes, parents are welcome.' },
    { q: 'Is it free to attend?', a: '[Free / paid]' },
    { q: 'How do I register?', a: 'Use the Register on WhatsApp button on this page. It opens WhatsApp with a message ready to send. You can also call +91 95626 60320.' },
  ],
};

// DUMMY DATA for layout and QA. Titles, dates, fees, trainers and agendas below are invented sample values.
// Replace every event with client-confirmed details before launch: JSON-LD, sitemap and .ics files render from these.
const img = {
  lab: { src: '/assets/hero-lab.webp', width: 1600, height: 900, alt: 'Militia training lab with workbenches and microscopes' },
  board: { src: '/assets/hero-main.webp', width: 768, height: 512, alt: "Technician's gloved hand working a screwdriver on a phone's logic board" },
  reception: { src: '/assets/hero-institution.webp', width: 1600, height: 900, alt: 'Militia institute reception with the illuminated Militia logo' },
} satisfies Record<string, EventImage>;

const free = { price: 0, feeLabel: 'Free' };
// dateShort ("12 December 2026") is derived from dateLabel ("Saturday, 12 December 2026").
const ev = (o: EventInput): Event => ({ ...defaults, seatsLabel: 'Limited seats', dateShort: o.dateLabel.split(', ')[1], ...o });

export const events: Event[] = [
  ev({
    slug: 'chip-level-repair-workshop-dec-2026',
    title: 'Chip-level repair hands-on workshop',
    type: 'Workshop',
    summary: 'A half-day bench session on diagnosing and fixing common logic board faults with a microscope and hot-air station.',
    startDate: '2026-12-12T10:00:00+05:30',
    endDate: '2026-12-12T13:30:00+05:30',
    dateLabel: 'Saturday, 12 December 2026',
    timeLabel: '10:00 am – 1:30 pm IST',
    duration: '3.5 hours',
    price: 499,
    feeLabel: '₹499',
    seatsLabel: '12 seats per batch',
    trainer: 'Arun Mohan',
    image: img.board,
    outcomes: ['Read a basic phone schematic', 'Use a multimeter to trace a short', 'Reflow a charging IC safely', 'Know which tools to buy first'],
    agenda: [
      { time: '10:00', title: 'Welcome and safety', text: 'Bench setup, ESD safety and a tool tour.' },
      { time: '10:30', title: 'Reading the board', text: 'Finding power lines and test points on a real board.' },
      { time: '11:30', title: 'Hands-on fault finding', text: 'Trace and fix a charging fault in pairs.' },
      { time: '13:00', title: 'Questions and course guidance', text: 'Which course fits you, and what comes next.' },
    ],
    faq: [
      { q: 'What is the fee?', a: '₹499, paid at the institute on the day.' },
      { q: 'Who can attend, and is a qualification needed?', a: 'Anyone aged 16 or above. No prior repair experience is needed.' },
      { q: 'What should I bring?', a: 'Just yourself. All tools and practice boards are provided.' },
      { q: 'Can parents attend?', a: 'Yes, parents are welcome.' },
      { q: 'Is it free to attend?', a: 'No. The ₹499 fee covers practice boards and materials.' },
      { q: 'How do I register?', a: 'Use the Register on WhatsApp button on this page. You can also call +91 95626 60320.' },
    ],
  }),
  ev({
    slug: 'career-seminar-mobile-technician-dec-2026',
    title: 'Careers in smartphone repair: free seminar',
    type: 'Seminar',
    summary: 'An hour on how a career as a mobile technician works, what each diploma covers and how students start their own shops.',
    startDate: '2026-12-19T11:00:00+05:30',
    endDate: '2026-12-19T12:30:00+05:30',
    dateLabel: 'Saturday, 19 December 2026',
    timeLabel: '11:00 am – 12:30 pm IST',
    duration: '1.5 hours',
    ...free,
    trainer: 'Sreejith Kumar',
    image: img.reception,
    outcomes: ['How the three diploma levels differ', 'Typical first jobs after the course', 'What it takes to open a repair shop', 'How placement assistance works'],
    agenda: [
      { time: '11:00', title: 'Welcome', text: 'About Militia and its service centre.' },
      { time: '11:15', title: 'Career paths', text: 'Service centre, your own shop or brand technician.' },
      { time: '11:45', title: 'Course walkthrough', text: 'Diploma, Advanced Diploma and Master Diploma.' },
      { time: '12:10', title: 'Open questions', text: 'Ask the trainers anything.' },
    ],
  }),
  ev({
    slug: 'admission-day-jan-2027',
    title: 'January batch admission day',
    type: 'Admission day',
    summary: 'Visit the lab, meet the trainers, watch a live repair and complete your admission for the January batch on the spot.',
    startDate: '2027-01-09T09:30:00+05:30',
    endDate: '2027-01-09T16:00:00+05:30',
    dateLabel: 'Saturday, 9 January 2027',
    timeLabel: '9:30 am – 4:00 pm IST',
    duration: 'Drop in any time',
    ...free,
    seatsLabel: 'Open to all',
    trainer: 'Militia trainers',
    image: img.lab,
    outcomes: ['Tour the lab and service centre', 'Watch a live chip-level repair', 'Get course and batch details', 'Complete admission on the day'],
    agenda: [
      { time: '9:30', title: 'Doors open', text: 'Walk in with a parent or friend.' },
      { time: '10:30', title: 'Live repair demo', text: 'Repeats every two hours.' },
      { time: '12:00', title: 'Course counselling', text: 'One-to-one with a trainer.' },
      { time: '14:00', title: 'Admissions desk', text: 'Forms and documents checked on the spot.' },
    ],
  }),
  ev({
    slug: 'iphone-repair-masterclass-jan-2027',
    title: 'iPhone board repair masterclass',
    type: 'Workshop',
    summary: 'An advanced full-day session for working technicians on iPhone no-power, charging and Face ID faults.',
    startDate: '2027-01-23T10:00:00+05:30',
    endDate: '2027-01-23T17:00:00+05:30',
    dateLabel: 'Saturday, 23 January 2027',
    timeLabel: '10:00 am – 5:00 pm IST',
    duration: 'Full day',
    price: 1499,
    feeLabel: '₹1,499',
    seatsLabel: '10 seats',
    trainer: 'Arun Mohan',
    image: img.board,
    outcomes: ['Diagnose no-power iPhones', 'Work on layered boards safely', 'Handle charging and Face ID faults', 'Quote repairs with confidence'],
    agenda: [
      { time: '10:00', title: 'iPhone board layout', text: 'Layered boards and common failure points.' },
      { time: '11:30', title: 'No-power diagnosis', text: 'Current readings and fault isolation.' },
      { time: '14:00', title: 'Charging and Face ID', text: 'Hands-on practice boards.' },
      { time: '16:30', title: 'Pricing and customer care', text: 'Quoting and warranty basics.' },
    ],
  }),
  ev({
    slug: 'parents-info-session-feb-2027',
    title: 'Information session for parents',
    type: 'Seminar',
    summary: 'A relaxed hour for parents on course structure, class timings, certification and what students do after the course.',
    startDate: '2027-02-06T16:00:00+05:30',
    endDate: '2027-02-06T17:00:00+05:30',
    dateLabel: 'Saturday, 6 February 2027',
    timeLabel: '4:00 pm – 5:00 pm IST',
    duration: '1 hour',
    ...free,
    trainer: 'Sreejith Kumar',
    image: img.reception,
  }),
  // Past events: these fill the "Past events" section.
  ev({
    slug: 'software-troubleshooting-workshop-oct-2026',
    title: 'Software troubleshooting workshop',
    type: 'Workshop',
    summary: 'Flashing, resets, malware removal and failed updates on Android phones.',
    startDate: '2026-10-17T10:00:00+05:30',
    endDate: '2026-10-17T13:00:00+05:30',
    dateLabel: 'Saturday, 17 October 2026',
    timeLabel: '10:00 am – 1:00 pm IST',
    duration: '3 hours',
    price: 299,
    feeLabel: '₹299',
    trainer: 'Arun Mohan',
    image: img.lab,
  }),
  ev({
    slug: 'admission-day-aug-2026',
    title: 'August batch admission day',
    type: 'Admission day',
    summary: 'Open day and admissions for the August batch.',
    startDate: '2026-08-08T09:30:00+05:30',
    endDate: '2026-08-08T16:00:00+05:30',
    dateLabel: 'Saturday, 8 August 2026',
    timeLabel: '9:30 am – 4:00 pm IST',
    duration: 'Drop in any time',
    ...free,
    trainer: 'Militia trainers',
    image: img.reception,
  }),
];

export const typeSlug = (type: string) => type.toLowerCase().replace(/\s+/g, '-');
export const eventTypes = [...new Set(events.map((e) => e.type))].map((label) => ({ label, slug: typeSlug(label) }));

export const getEvent = (slug: string) => events.find((e) => e.slug === slug);

const ts = (e: Event) => new Date(e.startDate ?? 0).getTime();

// Not yet started (or date unknown), soonest first, undated last.
// Cached for an hour: "now" is read once per hour rather than per request, so pages can still be prerendered.
export async function upcoming() {
  'use cache';
  cacheLife('hours');
  const now = Date.now();
  return events
    .filter((e) => !e.startDate || ts(e) >= now)
    .sort((a, b) => (a.startDate ? (b.startDate ? ts(a) - ts(b) : -1) : b.startDate ? 1 : 0));
}

// Already started, most recent first.
export async function past() {
  'use cache';
  cacheLife('hours');
  const now = Date.now();
  return events.filter((e) => e.startDate && ts(e) < now).sort((a, b) => ts(b) - ts(a));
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
