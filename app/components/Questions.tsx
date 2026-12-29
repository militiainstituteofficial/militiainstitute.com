import { Faq, H2, Section, TextLink, Wrap } from '@/app/components/ui';
import { enquiryHref } from '@/app/courses/data';
import { hours, org, tel, type Faq as FaqItem } from '@/app/data';

// FAQ with a contact card, shared by the home and Courses pages.
export default function Questions({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <Section data-place="faq" className={className} aria-labelledby="faq-title">
      <Wrap className="grid gap-10 md:grid-cols-12 md:items-start md:gap-12">
        <div className="grid gap-6 md:sticky md:top-[calc(var(--nav-h)+2rem)] md:col-span-5">
          <H2 id="faq-title">Questions</H2>
          <p className="reveal max-w-prose text-lead text-body">Answers to what students ask most. Anything else, ask us directly.</p>
          <div className="reveal grid gap-4 rounded-card bg-navy p-6 text-white md:p-8">
            <h3 className="text-xl leading-6 font-semibold">Still have a question?</h3>
            <p className="text-white/75">Open {hours.spoken}.</p>
            <div className="grid justify-items-start gap-1">
              <TextLink light icon="wa" href={enquiryHref()} target="_blank" rel="noopener">Message us on WhatsApp</TextLink>
              <TextLink light icon="phone" href={tel(org.phones[0])}>Call {org.phones[0]}</TextLink>
            </div>
          </div>
        </div>
        {/* Each question is its own panel; the open one gets a blue outline. */}
        <div className="reveal-group grid gap-3 md:col-span-7">
          {items.map((f, i) => <Faq key={f.q} {...f} panel open={i === 0} />)}
        </div>
      </Wrap>
    </Section>
  );
}
