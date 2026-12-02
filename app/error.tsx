'use client';

import { useEffect } from 'react';
import IconSprite from '@/app/components/IconSprite';
import StatusBlock from '@/app/_status/StatusBlock';
import { TextLink } from '@/app/components/ui';
import { org, tel } from '@/app/data';

// Shown when a page fails while rendering. The root layout (fonts, styles) is still in place.
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main id="main">
      <IconSprite />
      <StatusBlock
        mark="Oh no"
        title="This page didn't load"
        actions={
          <>
            <button type="button" onClick={() => retry()} className="inline-flex h-13 items-center rounded-btn bg-blue px-6 text-base font-semibold text-white transition-colors hover:bg-blue-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue">Try again</button>
            <TextLink icon="arrow" href="/">Go to the home page</TextLink>
            <TextLink icon="phone" href={tel(org.phones[0])}>Call us</TextLink>
          </>
        }
      >
        <p>Something went wrong on our side. Try again in a moment; if it keeps happening, call us and we'll help.</p>
        {error.digest && <p className="mt-2 text-sm text-muted">Reference: {error.digest}</p>}
      </StatusBlock>
    </main>
  );
}
