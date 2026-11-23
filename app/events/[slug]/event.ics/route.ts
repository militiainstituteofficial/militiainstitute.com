import { events, getEvent } from '@/app/events/data';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => events.map((e) => ({ slug: e.slug }));

const utc = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
// RFC 5545 TEXT escaping: backslash, semicolon, comma and newlines.
const esc = (t: string) => t.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

// Calendar file built from the event data. 404 until the event has a real start date.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const event = getEvent((await params).slug);
  if (!event || !event.startDate) return new Response('Not found', { status: 404 });
  const end = event.endDate || new Date(new Date(event.startDate).getTime() + 3 * 3600e3).toISOString();
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Militia//Events//EN', 'BEGIN:VEVENT',
    `UID:${event.slug}-${utc(event.startDate)}@militiainstitute.com`,
    `DTSTAMP:${utc(new Date().toISOString())}`,
    `DTSTART:${utc(event.startDate)}`, `DTEND:${utc(end)}`,
    `SUMMARY:${esc(event.title)}`, `DESCRIPTION:${esc(event.summary)}`, `LOCATION:${esc(`${event.venue.name}, ${event.venue.address}`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${event.slug}.ics"` } });
}
