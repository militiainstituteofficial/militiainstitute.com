import { H2, PrimaryButton, Section, TextLink, Wrap } from '@/app/components/ui';
import { APPLY, enquiryHref } from '@/app/courses/data';
import { hours, mapsHref } from '@/app/data';

// Same process as STEPS on /application.
const steps = [
  { title: 'Apply online or message us', text: 'Fill in the application form, or send us a message on WhatsApp.' },
  { title: 'We call you', text: 'We call the number you give. Ask us anything about the course, the fee and the next batch before you decide.' },
  { title: 'Visit the institute', text: `You are welcome to come and see the lab in Mavelikara. Open ${hours.spoken}.` },
];

export default function HowToJoin() {
  return (
    <Section data-place="join" aria-labelledby="join-title">
      <Wrap className="grid gap-10 md:grid-cols-12 md:items-start md:gap-12">
        <div className="grid gap-6 md:col-span-5">
          <H2 id="join-title">How to join</H2>
          <p className="reveal max-w-prose text-lead text-body">Three steps from your first message to seeing the lab for yourself.</p>
          <div className="reveal flex flex-wrap items-center gap-x-8 gap-y-3">
            <PrimaryButton href={APPLY}>Apply now</PrimaryButton>
            <TextLink icon="wa" href={enquiryHref()} target="_blank" rel="noopener">Chat on WhatsApp</TextLink>
          </div>
        </div>
        <ol className="reveal-group border-t border-line md:col-span-7">
          {steps.map((s, i) => (
            <li key={s.title} className="reveal flex gap-5 border-b border-line py-6 md:gap-6 md:py-8">
              <span aria-hidden="true" className="grid size-12 flex-none place-items-center rounded-btn bg-mist text-xl font-bold text-blue-deep tabular-nums">{i + 1}</span>
              <div className="grid gap-2">
                <h3 className="text-xl leading-6 font-semibold text-ink">{s.title}</h3>
                <p className="max-w-prose text-body">{s.text}</p>
                {i === steps.length - 1 && <div><TextLink icon="pin" href={mapsHref} target="_blank" rel="noopener">Open in Google Maps</TextLink></div>}
              </div>
            </li>
          ))}
        </ol>
      </Wrap>
    </Section>
  );
}
