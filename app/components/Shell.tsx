import type { ReactNode } from 'react';
import IconSprite from '@/app/components/IconSprite';
import Topbar from '@/app/components/Topbar';
import Nav from '@/app/components/Nav';
import Footer from '@/app/components/Footer';
import FloatingWhatsApp from '@/app/components/FloatingWhatsApp';
import RevealObserver from '@/app/components/RevealObserver';
import Magnetic from '@/app/components/Magnetic';

// Page chrome shared by every inner page (the home page has extra overlays and builds its own).
// `main` adds data-* attributes (analytics place/course) to <main>; `footerClass` wraps the footer (room for a sticky bar);
// `after` renders beside the footer (e.g. StickyRegister).
export default function Shell({ children, main, footerClass, after }: { children: ReactNode; main?: Record<`data-${string}`, string>; footerClass?: string; after?: ReactNode }) {
  return (
    <>
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      <Topbar />
      <Nav />
      <main id="main" {...main}>{children}</main>
      {footerClass ? <div className={footerClass}><Footer /></div> : <Footer />}
      {after}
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
