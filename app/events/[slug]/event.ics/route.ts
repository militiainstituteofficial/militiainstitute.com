import { eventStaticParams, getEvent } from '@/app/events/data';
import { SITE } from '@/app/data';

export const generateStaticParams = eventStaticParams;

const utc = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
// RFC 5545 TEXT escaping: backslash, semicolon, comma and newlines.
const esc = (t: string) => t.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

// RFC 5545 line folding: at most 75 octets per line, continuation lines start with a space. Never splits a UTF-8 character.
function fold(line: string) {
  const out: string[] = [];
  let cur = '', bytes = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    if (bytes + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
    cur += ch; bytes += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}
// All-day dates as YYYYMMDD; `plus` shifts by whole days (DTEND of an all-day event is exclusive).
const day = (iso: string, plus = 0) => new Date(Date.parse(`${iso.slice(0, 10)}T00:00:00Z`) + plus * 86400e3).toISOString().slice(0, 10).replace(/-/g, '');

// Calendar file built from the event data. 404 until the event has a real start date.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const event = await getEvent((await params).slug);
  if (!event || !event.startDate) return new Response('Not found', { status: 404 });
  const end = event.endDate || new Date(new Date(event.startDate).getTime() + 3 * 3600e3).toISOString();
  const [start, stop] = event.allDay
    ? [`DTSTART;VALUE=DATE:${day(event.startDate)}`, `DTEND;VALUE=DATE:${day(event.startDate, 1)}`]
    : [`DTSTART:${utc(event.startDate)}`, `DTEND:${utc(end)}`];
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Militia//Events//EN', 'BEGIN:VEVENT',
    `UID:${event.slug}-${utc(event.startDate)}@${new URL(SITE).hostname.replace(/^www\./, '')}`,
    `DTSTAMP:${utc(new Date().toISOString())}`,
    start, stop,
    `SUMMARY:${esc(event.title)}`, `DESCRIPTION:${esc(event.summary)}`, `LOCATION:${esc(`${event.venue.name}, ${event.venue.address}`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n';
  return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${event.slug}.ics"` } });
}
