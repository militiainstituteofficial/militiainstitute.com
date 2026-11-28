import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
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
import { bannerBadge, isLive } from '@/app/lib/banners';
import { getBannerSettings } from '@/app/lib/bannerSettings';

export const metadata: Metadata = { alternates: { canonical: '/' } };


const orgLd = { '@context': 'https://schema.org', ...orgNode };

// Sections are server components; only Nav, AnnouncementBar, Popup, Toast, Marquee, TestimonialCarousel
// and the render-nothing motion components (RevealObserver, Parallax, Magnetic) are client components.
export default async function Page() {
  // Cached and re-rendered hourly so a banner's start/end date (checked against today) takes effect without a save.
  'use cache';
  cacheLife('hours');
  const b = await getBannerSettings();
  const live = (id: keyof typeof b) => isLive(b[id]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd).replace(/</g, '\\u003c') }} />
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      {live('announcement-bar') && <AnnouncementBar title={b['announcement-bar'].title} body={b['announcement-bar'].body} icon={b['announcement-bar'].icon} />}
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
      <Popup enabled={live('welcome-popup')} title={b['welcome-popup'].title} body={b['welcome-popup'].body} photo={b['welcome-popup'].photo} />
      {live('corner-toast') && <Toast title={b['corner-toast'].title} body={b['corner-toast'].body} icon={b['corner-toast'].icon} badge={bannerBadge(b['corner-toast'])} endsOn={b['corner-toast'].endsOn} photo={b['corner-toast'].photo} />}
      <RevealObserver />
      <Parallax />
      <Magnetic />
    </>
  );
}
