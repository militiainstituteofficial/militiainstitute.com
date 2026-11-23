import type { ReactNode } from 'react';
import IconSprite from '@/app/components/IconSprite';
import Topbar from '@/app/components/Topbar';
import Nav from '@/app/components/Nav';
import Footer from '@/app/components/Footer';
import FloatingWhatsApp from '@/app/components/FloatingWhatsApp';
import RevealObserver from '@/app/components/RevealObserver';
import Magnetic from '@/app/components/Magnetic';

// Page chrome shared by /blog and /blog/[slug].
export default function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      <Topbar />
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <FloatingWhatsApp />
      <RevealObserver />
      <Magnetic />
    </>
  );
}

// Escape "<" so post text can never close the script tag.
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
