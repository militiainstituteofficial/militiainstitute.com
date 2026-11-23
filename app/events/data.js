// Event data. Unknown facts stay in [brackets] until the client confirms them.
// To add an event: append an object to `events` (copy one, spread `defaults`, change slug/title/type/image).
// startDate / endDate: ISO with +05:30 (e.g. '2026-12-05T10:00:00+05:30'). While null the event is treated as
// upcoming, sorts last, and renders no JSON-LD, no "Add to calendar" link and no .ics file.
// price: number in INR once confirmed (0 for free), else null.

const venue = {
  name: 'Militia Smartphone Institute',
  address: '1st Floor, Palamootil Golden Complex, Pulimoodu Jn., Mavelikara', // same address as Footer and Topbar
  town: 'Mavelikara, Alappuzha',
  landmark: '[Landmark directions]',
};

// Shared by every event so they are not repeated.
const defaults = {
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

export const events = [
  {
    ...defaults,
    slug: 'workshop',
    title: '[Workshop title]',
    type: 'Workshop',
    summary: 'See the lab, meet the trainers and learn how smartphone repair is taught at Militia.',
    image: { src: '/assets/hero-lab.webp', width: 1600, height: 900, alt: 'Militia training lab with workbenches and microscopes' },
  },
  {
    ...defaults,
    slug: 'seminar',
    title: '[Seminar title]',
    type: 'Seminar',
    summary: 'Hear how a career in smartphone repair works and what the Militia courses cover.',
    image: { src: '/assets/hero-main.webp', width: 768, height: 512, alt: "Technician's gloved hand working a screwdriver on a phone's logic board" },
  },
  {
    ...defaults,
    slug: 'admission-day',
    title: '[Admission day title]',
    type: 'Admission day',
    summary: 'Visit the institute, ask your questions and find out how to apply for a course.',
    image: { src: '/assets/hero-institution.webp', width: 1600, height: 900, alt: 'Militia institute reception with the illuminated Militia logo' },
  },
];

export const typeSlug = (type) => type.toLowerCase().replace(/\s+/g, '-');
export const eventTypes = [...new Set(events.map((e) => e.type))].map((label) => ({ label, slug: typeSlug(label) }));

export const getEvent = (slug) => events.find((e) => e.slug === slug);

const ts = (e) => new Date(e.startDate).getTime();

// Not yet started (or date unknown), soonest first, undated last.
export function upcoming() {
  const now = Date.now();
  return events
    .filter((e) => !e.startDate || ts(e) >= now)
    .sort((a, b) => (a.startDate ? (b.startDate ? ts(a) - ts(b) : -1) : b.startDate ? 1 : 0));
}

// Already started, most recent first.
export function past() {
  const now = Date.now();
  return events.filter((e) => e.startDate && ts(e) < now).sort((a, b) => ts(b) - ts(a));
}

const tz = 'Asia/Kolkata';
// Day number and short month for the date block; placeholders while the date is unknown.
export function dayMonth(startDate) {
  if (!startDate) return { day: '[DD]', month: '[Mon]' };
  const d = new Date(startDate);
  return {
    day: d.toLocaleString('en-IN', { day: 'numeric', timeZone: tz }),
    month: d.toLocaleString('en-IN', { month: 'short', timeZone: tz }),
  };
}

export const registerHref = (e) => `https://wa.me/919562660320?text=${encodeURIComponent(`Hi, I'd like to register for ${e.title} on ${e.dateShort}. Name: `)}`;
export const askHref = `https://wa.me/919562660320?text=${encodeURIComponent("Hi, I'd like to know about the next batch and upcoming events.")}`;
export const mapsHref = (e) => `https://maps.google.com/?q=${encodeURIComponent(`${e.venue.name}, ${e.venue.address}`)}`;

// EducationEvent structured data; null until a real startDate exists.
export function eventJsonLd(e, pageUrl, imageUrl) {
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
