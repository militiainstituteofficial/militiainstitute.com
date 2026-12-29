import { Suspense } from 'react';
import Shell, { JsonLd } from '@/app/components/Shell';
import { Section, Wrap } from '@/app/components/ui';
import Icon from '@/app/components/Icon';
import ApplicationForm from '@/app/application/ApplicationForm';
import { STEPS } from '@/app/application/data';
import { courses } from '@/app/courses/data';
import { org, tel, waLink } from '@/app/data';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { pageMeta } from '@/app/lib/meta';

export const metadata = pageMeta({
  title: 'Apply for a Mobile Technician Course',
  description: `Apply for a smartphone engineering course at ${org.name} in Mavelikara, Alappuzha, or send us an enquiry.`,
  path: '/application',
});

type SP = Promise<{ kind?: string | string[]; course?: string | string[] }>;

// The page shell is prerendered with the plain "Apply now" form; ?kind=enquiry and ?course= swap it in at request time.
export default function ApplicationPage({ searchParams }: { searchParams: SP }) {
  return (
    <Shell>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Apply', path: '/application' }])} />
      <Suspense fallback={<Apply kind="application" />}>
        <FromParams searchParams={searchParams} />
      </Suspense>
    </Shell>
  );
}

async function FromParams({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = typeof sp.course === 'string' ? sp.course : '';
  return <Apply kind={sp.kind === 'enquiry' ? 'enquiry' : 'application'} match={courses.find((c) => c.slug === q || c.name === q)} />;
}

function Apply({ kind, match }: { kind: 'application' | 'enquiry'; match?: (typeof courses)[number] }) {
  const course = match?.name ?? '';
  const phone = org.phones[0];
  return (
      <Section aria-labelledby="apply-title">
        <Wrap>
          <div className="max-w-2xl">
            <h1 id="apply-title" className="text-display text-balance text-ink">{kind === 'enquiry' ? 'Send an enquiry' : 'Apply now'}</h1>
            <p className="mt-5 text-lead text-body">{kind === 'enquiry' ? 'Ask us about courses or batches. We will get back to you on the number you give.' : 'Tell us who you are and which course you want. We will contact you to take it from there.'}</p>
            {course && <p className="mt-4 text-base text-body">Course: <strong className="font-semibold text-ink">{course}</strong></p>}
          </div>
          <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-7">
              <ApplicationForm key={`${kind}:${course}`} kind={kind} course={course} courseSlug={match?.slug} />
            </div>
            <aside aria-label="After you send this form" className="grid gap-8 lg:sticky lg:top-28 lg:col-span-5">
              <div>
                <h2 className="text-xl font-semibold text-ink">What happens next</h2>
                <ol className="mt-4 grid gap-3">
                  {STEPS.map((s, i) => (
                    <li key={s} className="flex items-start gap-3 text-body">
                      <span aria-hidden="true" className="grid size-8 flex-none place-items-center rounded-chip bg-mist text-sm font-semibold text-blue-deep tabular-nums">{i + 1}</span>
                      <span className="pt-1">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-card border border-line bg-white p-5">
                <h2 className="text-xl font-semibold text-ink">Prefer to talk now?</h2>
                <ul className="mt-3 grid">
                  <li><a className="tlink ulink hit tabular-nums" href={tel(phone)}><Icon name="phone" /><span>Call {phone}</span></a></li>
                  <li><a className="tlink ulink hit" href={waLink()} rel="noopener" target="_blank"><Icon name="wa" /><span>WhatsApp us</span></a></li>
                  <li className="flex items-start gap-2 pt-2 text-body"><span className="mt-0.5 text-lg text-blue"><Icon name="pin" /></span><address className="not-italic">{org.streetAddress}, {org.locality}, {org.district} {org.postalCode}</address></li>
                </ul>
              </div>
            </aside>
          </div>
        </Wrap>
      </Section>
  );
}
