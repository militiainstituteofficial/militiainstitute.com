import type { Metadata } from 'next';
import Shell from '@/app/components/Shell';
import StatusBlock from '@/app/_status/StatusBlock';
import { PrimaryButton, TextLink } from '@/app/components/ui';
import { org, tel } from '@/app/data';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <Shell>
      <StatusBlock
        mark="404"
        title="We couldn't find that page"
        actions={
          <>
            <PrimaryButton href="/">Go to the home page</PrimaryButton>
            <TextLink icon="cap" href="/courses">See our courses</TextLink>
            <TextLink icon="phone" href={tel(org.phones[0])}>Call us</TextLink>
          </>
        }
      >
        <p>The link may be old, or the page may have moved. Our courses, blog and contact details are all a click away.</p>
      </StatusBlock>
    </Shell>
  );
}
