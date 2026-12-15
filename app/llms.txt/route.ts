import { SITE, org, hours, services } from '@/app/data';
import { courses } from '@/app/courses/data';
import { upcoming } from '@/app/events/data';
import { getAllPosts } from '@/app/lib/posts';

// llms.txt (llmstxt.org): a plain-markdown map of the site for AI assistants and answer engines.
export async function GET() {
  const posts = (await getAllPosts()).filter((p) => !p.canonical);
  const events = await upcoming();
  const link = (path: string, title: string, note: string) => `- [${title}](${SITE}${path}): ${note}`;
  const body = [
    `# ${org.name}`,
    '',
    `> Mobile phone technician training institute in ${org.locality} (also spelled Mavelikara), ${org.district}, ${org.region}, India, running since 2017. A 9-month AI Integrated Smartphone Engineering programme and three diploma levels (with a recognised certificate; the institute is an ESSC Training Provider (TP/498) and a STED Council Authorised Training Centre (486/ALY/17), certified by NCVET) in smartphone engineering, taught hands-on in a lab attached to a working phone service centre, with 100% placement assistance.`,
    '',
    '## Key facts',
    `- Address: ${org.streetAddress}, ${org.locality}, ${org.district}, ${org.region} ${org.postalCode}, India`,
    `- Phone / WhatsApp: ${org.phones.join(', ')}`,
    `- Email: ${org.email}`,
    `- Hours: ${hours.line}; ${hours.closed}`,
    '- Fees, durations and batch dates: shared on request by phone or WhatsApp',
    '',
    '## Courses',
    link('/courses', 'All courses', 'the flagship programme and the three diploma levels compared'),
    ...courses.map((c) => link(`/courses/${c.slug}`, c.name, `${c.level ? `Level ${c.level} of 3. ` : 'Flagship programme. '}${c.metaDescription}`)),
    '',
    '## Repair service centre',
    link('/repairs', 'Mobile phone repairs', services.map((s) => s.title).join(', ')),
    '',
    ...(events.length ? ['## Upcoming events', ...events.map((e) => link(`/events/${e.slug}`, e.title, `${e.dateShort}. ${e.summary}`)), ''] : []),
    '## Pages',
    link('/about', 'About us', 'history, trainers and the lab'),
    link('/placements', 'Placements', 'career opportunities and placement support'),
    link('/application', 'Apply', 'course application form'),
    link('/testimonials', 'Testimonials', 'reviews from students and customers'),
    link('/contact', 'Contact', 'address, map, phone and opening hours'),
    link('/events', 'Events', 'workshops and seminars'),
    '',
    ...(posts.length ? ['## Blog', ...posts.map((p) => link(`/blog/${p.slug}`, p.title, p.description)), ''] : []),
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
