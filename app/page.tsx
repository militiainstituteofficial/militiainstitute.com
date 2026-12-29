import { cacheLife } from 'next/cache';
import { JsonLd } from '@/app/components/Shell';
import IconSprite from '@/app/components/IconSprite';
import AnnouncementBar from '@/app/components/AnnouncementBar';
import Topbar from '@/app/components/Topbar';
import Nav from '@/app/components/Nav';
import Hero from '@/app/components/Hero';
import Brands from '@/app/components/Brands';
import CoursesOffered from '@/app/components/CoursesOffered';
import Syllabus from '@/app/components/Syllabus';
import HowToJoin from '@/app/components/HowToJoin';
import Certifications from '@/app/components/Certifications';
import PlacementPartners from '@/app/components/PlacementPartners';
import Services from '@/app/components/Services';
import Divisions from '@/app/components/Divisions';
import StudentSuccess from '@/app/components/StudentSuccess';
import Testimonials from '@/app/components/Testimonials';
import Team from '@/app/components/Team';
import Questions from '@/app/components/Questions';
import EnquiryCta from '@/app/components/EnquiryCta';
import Footer from '@/app/components/Footer';
import FloatingWhatsApp from '@/app/components/FloatingWhatsApp';
import Popup from '@/app/components/Popup';
import Toast from '@/app/components/Toast';
import RevealObserver from '@/app/components/RevealObserver';
import Parallax from '@/app/components/Parallax';
import Magnetic from '@/app/components/Magnetic';
import { homeFaq } from '@/app/courses/data';
import { SITE, navLinks, org, orgNode } from '@/app/data';
import { pageMeta } from '@/app/lib/meta';
import { bannerBadge, isLive } from '@/app/lib/banners';
import { getBannerSettings } from '@/app/lib/bannerSettings';

export const metadata = pageMeta({
  title: `Best Smartphone Engineering Institute in Kerala | ${org.name}`,
  absolute: true,
  description: 'Best smartphone engineering institute in Kerala: smartphone repairing course with hands-on chip-level training at Militia, Mavelikara, Alappuzha.',
  path: '/',
});

const orgLd = { '@context': 'https://schema.org', ...orgNode };
const siteLd = { '@context': 'https://schema.org', '@type': 'WebSite', name: org.name, alternateName: ['Militia', 'Militia Institute', 'Militia Smartphone Engineering Institute Kerala'], url: SITE, inLanguage: 'en-IN', publisher: { '@id': `${SITE}/#org` } };

// Main sections for Google: sitelinks are Google's choice, this plus the nav, footer and sitemap are the signals it reads.
const navLd = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Main navigation', itemListElement: navLinks.map((l, i) => ({ '@type': 'SiteNavigationElement', position: i + 1, name: l.label, url: `${SITE}${l.href}` })) };

// Sections are server components; only Nav, AnnouncementBar, Popup, Toast, Marquee
// and the render-nothing motion components (RevealObserver, Parallax, Magnetic) are client components.
export default async function Page() {
  // Cached and re-rendered hourly so a banner's start/end date (checked against today) takes effect without a save.
  'use cache';
  cacheLife('hours');
  const b = await getBannerSettings();
  const live = (id: keyof typeof b) => isLive(b[id]);
  return (
    <>
      <JsonLd data={orgLd} />
      <JsonLd data={siteLd} />
      <JsonLd data={navLd} />
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      {live('announcement-bar') && <AnnouncementBar title={b['announcement-bar'].title} body={b['announcement-bar'].body} icon={b['announcement-bar'].icon} />}
      <Topbar />
      <Nav />
      <main id="main">
        <Hero />
        <Brands />
        <CoursesOffered />
        <Syllabus />
        <HowToJoin />
        <Certifications />
        <StudentSuccess />
        <PlacementPartners />
        <Testimonials />
        <Divisions />
        <Services />
        <Team />
        <Questions items={homeFaq} />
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
