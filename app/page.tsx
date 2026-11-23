import type { Metadata } from 'next';
import IconSprite from '@/app/components/IconSprite';
import AnnouncementBar from '@/app/components/AnnouncementBar';
import Topbar from '@/app/components/Topbar';
import Nav from '@/app/components/Nav';
import Hero from '@/app/components/Hero';
import Brands from '@/app/components/Brands';
import Services from '@/app/components/Services';
import Divisions from '@/app/components/Divisions';
import StudentSuccess from '@/app/components/StudentSuccess';
import Testimonials from '@/app/components/Testimonials';
import EnquiryCta from '@/app/components/EnquiryCta';
import Footer from '@/app/components/Footer';
import FloatingWhatsApp from '@/app/components/FloatingWhatsApp';
import Popup from '@/app/components/Popup';
import Toast from '@/app/components/Toast';
import RevealObserver from '@/app/components/RevealObserver';
import Parallax from '@/app/components/Parallax';
import Magnetic from '@/app/components/Magnetic';
import { orgNode } from '@/app/data';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const orgLd = { '@context': 'https://schema.org', ...orgNode };

// Sections are server components; only Nav, AnnouncementBar, Popup, Toast, Marquee, TestimonialRail
// and the render-nothing motion components (RevealObserver, Parallax, Magnetic) are client components.
export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd).replace(/</g, '\\u003c') }} />
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      <AnnouncementBar />
      <Topbar />
      <Nav />
      <main id="main">
        <Hero />
        <Brands />
        <Services />
        <Divisions />
        <StudentSuccess />
        <Testimonials />
        <EnquiryCta />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <Popup />
      <Toast />
      <RevealObserver />
      <Parallax />
      <Magnetic />
    </>
  );
}
