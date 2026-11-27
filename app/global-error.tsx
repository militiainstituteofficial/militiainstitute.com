'use client';

import '@/app/tailwind.css';
import StatusBlock from '@/app/_status/StatusBlock';

// Last-resort page when the root layout itself fails: replaces the whole document, so it brings its own <html>.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <title>Something went wrong | Militia Smartphone Institute</title>
        <main id="main">
          <StatusBlock
            mark="Oh no"
            title="The site didn't load"
            actions={
              <>
                <button type="button" onClick={() => retry()} className="inline-flex h-13 items-center rounded-btn bg-blue px-6 text-base font-semibold text-white hover:bg-blue-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue">Try again</button>
                <a href="tel:+919562660320" className="inline-flex min-h-11 items-center text-base font-semibold text-navy underline underline-offset-4">Call us: +91 95626 60320</a>
              </>
            }
          >
            <p>Something went wrong on our side. Try again in a moment.</p>
            {error.digest && <p className="mt-2 text-sm text-muted">Reference: {error.digest}</p>}
          </StatusBlock>
        </main>
      </body>
    </html>
  );
}
