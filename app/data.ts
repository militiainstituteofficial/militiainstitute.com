export const SITE = 'https://www.militiainstitute.com';

export type Org = {
  name: string;
  url: string;
  logo: string;
  image: string;
  phones: string[];
  email: string;
  streetAddress: string;
  locality: string;
  region: string;
  district: string;
  postalCode: string;
  country: string;
  days: string[];
  opens: string;
  closes: string;
  facebook: string;
  instagram: string;
  youtube: string;
};
export type NavItem = { label: string; href: string };
export type Feature = { icon: string; title: string; text: string };
export type FactItem = { icon: string; text: string };
export type Brand = { name: string; src: string };
export type Service = { icon: string; title: string; text: string; sr: string };
export type Faq = { q: string; a: string };
export type Testimonial = { featured?: boolean; name: string; role: string; rating?: number; text: string; photo?: string };

// Name, address, phone, hours and socials: one source for the Footer and the home JSON-LD.
export const org: Org = {
  name: 'Militia Smartphone Institute',
  url: SITE,
  logo: `${SITE}/assets/brand/militia-logo.png`,
  image: `${SITE}/assets/hero-institution.webp`,
  phones: ['+91 95626 60320', '+91 88919 80001'],
  email: 'militiamobilecare@gmail.com',
  streetAddress: '1st Floor, Plamoottil Golden Complex, Pulimoodu Jn.',
  locality: 'Mavelikkara',
  region: 'Kerala',
  district: 'Alappuzha',
  postalCode: '690101',
  country: 'IN',
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  opens: '09:00',
  closes: '22:00',
  facebook: 'https://www.facebook.com/share/1CVRoFJLP2/',
  instagram: 'https://www.instagram.com/militiasmartphoneinstitute',
  youtube: 'https://www.youtube.com/@militiasmartphoneinstitute',
};
// Centre of plus code 6JXR6GXM+R8 ("6GXM+R8 Mavelikara"). TODO Google Business Profile URL unknown: add to sameAs.
// Students come from across the state, so every district is listed in areaServed.
const keralaDistricts = ['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Alappuzha', 'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'];
// Search phrases for the keywords meta tag (Bing reads it; Google ignores it, it ranks on visible text and titles).
export const seoKeywords = [
  'best smartphone engineering institute in Kerala', 'smartphone engineering course Kerala', 'best mobile repairing institute in Kerala',
  'mobile phone repairing course Kerala', 'mobile repairing course near me', 'mobile repairing training centre Kerala', 'mobile technician course Kerala',
  'chip level mobile repairing course Kerala', 'chip level training institute Kerala', 'motherboard repair course', 'mobile hardware course', 'mobile software course',
  'smartphone repair training', 'iPhone repair course Kerala', 'Android repair course', 'diploma in mobile repairing Kerala', 'diploma in smartphone engineering',
  'advanced diploma in mobile repairing', 'mobile repairing course with placement', 'mobile repairing course with certificate', 'ESSC certified mobile repairing course',
  'NCVET mobile technician course', 'STED approved smartphone engineering diploma', 'AI integrated smartphone engineering course', 'mobile service training institute', 'mobile phone repair shop Mavelikara',
  'mobile repairing course Mavelikara', 'mobile repairing course Alappuzha', 'Militia Smartphone Institute', 'Militia Mobile Care',
  'മൊബൈൽ റിപ്പയറിങ് കോഴ്സ്', 'മൊബൈൽ ഫോൺ റിപ്പയറിങ് പഠനം കേരളം',
  'top mobile repairing institute in Kerala', 'no 1 mobile repairing institute in Kerala', 'best mobile repairing course in Kerala', 'best mobile phone training institute Kerala',
  'mobile repairing institute in Kerala', 'mobile repairing classes Kerala', 'mobile repairing course fees Kerala', 'mobile repairing course duration',
  'mobile repairing course after 10th', 'mobile repairing course after 12th', 'mobile repairing course for beginners', 'short term mobile repairing course',
  'professional mobile repairing course', 'certified mobile technician course', 'smartphone technician course', 'smartphone servicing course',
  'cell phone repair course', 'phone repair training institute', 'mobile repair job oriented course', 'mobile technician jobs Kerala', 'mobile technician jobs abroad',
  'advanced chip level training', 'BGA rework training', 'IC level mobile repairing', 'mobile board level repair course', 'micro soldering course',
  'iPhone chip level repair course', 'iPhone motherboard repair training', 'Samsung repair training', 'mobile software flashing course', 'FRP unlock course',
  'mobile unlocking course', 'mobile display replacement training', 'mobile water damage repair course', 'laptop and mobile repairing course',
  'skill development course Kerala', 'Skill India mobile repairing course', 'NSDC mobile repairing course', 'vocational course Kerala', 'self employment course Kerala',
  'start your own mobile shop', 'mobile repairing course with hostel', 'mobile repairing course with bank loan',
  'മൊബൈൽ ഫോൺ ടെക്നീഷ്യൻ കോഴ്സ്', 'ചിപ്പ് ലെവൽ മൊബൈൽ റിപ്പയറിങ്', 'മൊബൈൽ റിപ്പയറിങ് പഠിക്കാം', 'മാവേലിക്കര മൊബൈൽ റിപ്പയറിങ്',
  'mobile repair shop Mavelikara', 'phone repair near me Mavelikara', 'iPhone repair Mavelikara', 'mobile service centre Alappuzha', 'screen replacement Mavelikara', 'battery replacement Mavelikara',
  ...['Thiruvananthapuram', 'Kollam', 'Pathanamthitta', 'Kottayam', 'Idukki', 'Ernakulam', 'Kochi', 'Thrissur', 'Palakkad', 'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod', 'Kayamkulam', 'Chengannur', 'Haripad', 'Thiruvalla', 'Pandalam', 'Adoor', 'Karunagappally', 'Kottarakkara'].flatMap((p) => [`mobile repairing course ${p}`, `mobile repairing institute ${p}`, `chip level training ${p}`]),
];
const geo = { '@type': 'GeoCoordinates', latitude: 9.2495625, longitude: 76.5333125 };
// Shared by the home page (with @context) and /about (as mainEntity).
export const orgNode = {
  '@type': 'EducationalOrganization',
  '@id': `${SITE}/#org`,
  name: org.name,
  alternateName: ['Militia', 'Militia Mobile Care'],
  description: 'Best smartphone engineering and chip-level mobile repairing training institute in Kerala, based in Mavelikara, Alappuzha, Kerala, offering a professional mobile technician course in three diploma levels, with a working phone service centre attached.',
  url: org.url,
  logo: org.logo,
  image: org.image,
  telephone: org.phones[0],
  email: org.email,
  foundingDate: '2017',
  areaServed: [{ '@type': 'City', name: org.locality, alternateName: 'Mavelikara' }, ...['Kayamkulam', 'Chengannur', 'Haripad', 'Thiruvalla', 'Pandalam'].map((name) => ({ '@type': 'City', name })), ...keralaDistricts.map((name) => ({ '@type': 'AdministrativeArea', name })), { '@type': 'State', name: 'Kerala' }],
  slogan: 'Best Smartphone Engineering Institute in Kerala',
  knowsAbout: ['Smartphone engineering', 'Mobile repairing course in Kerala', 'Chip-level training', 'Motherboard repair', 'iPhone and Android repair', 'Mobile hardware and software', 'Smartphone repair', 'Smartphone repairing course', 'Mobile phone technician training', 'Chip-level mobile repair', 'Mobile software troubleshooting'],
  contactPoint: org.phones.map((telephone) => ({ '@type': 'ContactPoint', telephone, contactType: 'customer service', areaServed: 'IN' })),
  address: {
    '@type': 'PostalAddress',
    streetAddress: org.streetAddress,
    addressLocality: org.locality,
    addressRegion: org.region,
    postalCode: org.postalCode,
    addressCountry: org.country,
  },
  geo,
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: org.days, opens: org.opens, closes: org.closes }],
  sameAs: [org.facebook, org.instagram, org.youtube],
};
/** FAQPage JSON-LD for questions shown on the page (structured data must match visible text). */
export const faqJsonLd = (items: Faq[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
export const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;
/** WhatsApp chat link to the main number, with optional prefilled text. */
export const waLink = (text?: string) => `https://wa.me/${org.phones[0].replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const mapsHref = `https://maps.google.com/?q=${encodeURIComponent('6GXM+R8 Mavelikara, Kerala')}`;

// Opening hours text, derived from org.days / opens / closes so the sentence is written once.
const t12 = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`; };
const firstDay = org.days[0];
const lastDay = org.days[org.days.length - 1];
export const hours = {
  /** "Monday–Saturday 9am–10pm" */
  line: `${firstDay}–${lastDay} ${t12(org.opens)}–${t12(org.closes)}`,
  /** "Monday to Saturday, 9am to 10pm": use as `Open ${hours.spoken}.` */
  spoken: `${firstDay} to ${lastDay}, ${t12(org.opens)} to ${t12(org.closes)}`,
  /** "Mon–Sat" */
  days: `${firstDay.slice(0, 3)}–${lastDay.slice(0, 3)}`,
  /** "9am–10pm" */
  time: `${t12(org.opens)}–${t12(org.closes)}`,
  closed: 'Sunday closed',
};

// Ordered by visitor intent: courses first (primary goal), then events, trust, repairs, reading, contact.
// Home is reached via the logo.
export const navLinks: NavItem[] = [
  { label: 'About us', href: '/about' },
  { label: 'Courses', href: '/courses' },
  { label: 'Placements', href: '/placements' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Events', href: '/events' },
  { label: 'Blog', href: '/blog' },
  { label: 'Repairs', href: '/repairs' },
  { label: 'Contact', href: '/contact' },
];

export const features: Feature[] = [
  { icon: 'wrench', title: 'Hands-on training', text: 'Practice on real devices' },
  { icon: 'users', title: 'Expert trainers', text: 'Experience from smartphone companies' },
  { icon: 'cpu', title: 'Modern lab', text: 'Up-to-date tools & equipment' },
  { icon: 'shield', title: 'Quality repairs', text: 'High-quality parts, every time' },
];

// NCVET and STED copy: client brochure, verbatim. ESSC copy: from the institute's Training Provider certificate.
// `doc`: the certificate scan shown on home and /about; `approval`: a second scan shown on /about only.
type CertDoc = { src: string; width: number; height: number; alt: string; caption: string };
export const certifications: { name: string; fullName: string; text: string; doc?: CertDoc; approval?: CertDoc; facts?: { label: string; value: string }[] }[] = [
  { name: 'ESSC', fullName: 'Electronics Sector Skills Council of India', text: 'Militia Smartphone Institute is an approved Training Provider of the Electronics Sector Skills Council of India (ESSC). ESSC works with NSDC and NCVET under the Skill India mission to set industry standards for training and certification in the electronics sector.',
    facts: [{ label: 'TP ID', value: 'TP/498' }, { label: 'Effective from', value: '1 April 2026' }, { label: 'Valid till', value: '31 March 2027' }],
    doc: { src: '/assets/certs/essc-training-provider.webp', width: 1600, height: 1152, alt: 'ESSC Training Provider Certificate for Militia Smartphone Institute, TP ID TP/498, valid till 31 March 2027', caption: 'ESSC Training Provider Certificate, TP/498' } },
  { name: 'NCVET', fullName: 'National Council for Vocational Education and Training', text: 'NCVET (National Council for Vocational Education and Training) is the national regulatory body under the Government of India that promotes quality, standardization, and excellence in vocational education and skill development. It works to establish a unified framework for skill-based qualifications, helping learners gain industry-relevant competencies and improving employability across various sectors.' },
  { name: 'STED Council', fullName: 'Scientific & Technical Education Development Council', text: 'STED Council (Scientific & Technical Education Development Council) is an organization dedicated to promoting skill development, vocational education, and technical training. It focuses on providing industry-oriented programs that enhance practical knowledge, professional competencies, and employability, helping learners build successful careers in various technical and service sectors.',
    // Facts from the STED Authorised Training Partner and Course Approval certificates.
    facts: [{ label: 'ATC code', value: '486/ALY/17' }, { label: 'Approved course', value: 'Diploma in Smartphone Engineering' }, { label: 'Valid till', value: '31 December 2026' }],
    doc: { src: '/assets/certs/sted-authorised-training-centre.webp', width: 1100, height: 1556, alt: 'STED Council Authorised Training Partner certificate for Militia Smartphone Institute, Alappuzha, ATC code 486/ALY/17, renewal date 31 December 2026', caption: 'STED Council Authorised Training Partner, 486/ALY/17' },
    approval: { src: '/assets/certs/sted-course-approval.webp', width: 1100, height: 1556, alt: 'STED Council Course Approval Certificate, ATC code 486/ALY/17: Diploma in Smartphone Engineering (SSLC, 6 months) approved for regular offline training, valid up to 31 December 2026', caption: 'STED Council Course Approval Certificate' } },
];

// Skill India, NCVET and NSDC marks, as on the ESSC certificate.
export const accreditationLogos = { src: '/assets/certs/accreditation-logos.webp', width: 1200, height: 411, alt: 'Skill India, NCVET and NSDC logos' };

export const facts: FactItem[] = [
  { icon: 'award', text: 'ESSC, NCVET & STED Council certified' },
  { icon: 'brief', text: '100% placement assistance' },
  { icon: 'users', text: '1,000+ successful learners' },
  { icon: 'cal', text: 'Since 2017' },
];

export const brands: Brand[] = [
  { name: 'iPhone', src: '/assets/brand-iphone.png' },
  { name: 'Samsung', src: '/assets/brand-samsung.png' },
  { name: 'Xiaomi', src: '/assets/brand-xiaomi.png' },
  { name: 'Oppo', src: '/assets/brand-oppo.png' },
  { name: 'HTC', src: '/assets/brand-htc.png' },
  { name: 'Nokia', src: '/assets/brand-nokia.png' },
];

// From the institute brochure (page 7). Native size: the brochure only holds ~1073px for the whole page.
// group: 'brand' = smartphone makers, 'retail' = retail and service chains (grouped for display only).
export const placementPartners: { name: string; src: string; width: number; height: number; group: 'brand' | 'retail' }[] = [
  { name: 'Oxygen', src: '/assets/partners/oxygen.webp', width: 266, height: 142, group: 'retail' },
  { name: 'OPPO', src: '/assets/partners/oppo.webp', width: 240, height: 138, group: 'brand' },
  { name: 'easy store', src: '/assets/partners/easy-store.webp', width: 316, height: 144, group: 'retail' },
  { name: 'Motorola', src: '/assets/partners/motorola.webp', width: 270, height: 184, group: 'brand' },
  { name: 'iPhone', src: '/assets/partners/iphone.webp', width: 246, height: 55, group: 'brand' },
  { name: 'Samsung', src: '/assets/partners/samsung.webp', width: 252, height: 90, group: 'brand' },
  { name: 'vivo', src: '/assets/partners/vivo.webp', width: 240, height: 69, group: 'brand' },
  { name: 'OnePlus', src: '/assets/partners/oneplus.webp', width: 311, height: 78, group: 'brand' },
  { name: 'Mi', src: '/assets/partners/mi.webp', width: 130, height: 130, group: 'brand' },
  { name: 'realme', src: '/assets/partners/realme.webp', width: 222, height: 72, group: 'brand' },
  { name: 'Nokia', src: '/assets/partners/nokia.webp', width: 243, height: 54, group: 'brand' },
  { name: 'itel', src: '/assets/partners/itel.webp', width: 174, height: 143, group: 'brand' },
  { name: 'iCare Mobile', src: '/assets/partners/icare.webp', width: 262, height: 148, group: 'retail' },
];

export const services: Service[] = [
  { icon: 'phone2', title: 'Mobile servicing', text: 'Fast, reliable repairs for every kind of damage, at competitive prices.', sr: 'about mobile servicing' },
  { icon: 'refresh', title: 'Software updation', text: 'Software updates and fixes that keep your phone fast and running smoothly.', sr: 'about software updation' },
  { icon: 'lock', title: 'Mobile unlocking', text: 'Unlock codes for iPhone, Samsung, LG, HTC and other leading brands.', sr: 'about mobile unlocking' },
  { icon: 'truck', title: 'Pick-up & delivery', text: 'We collect your smartphone, repair it, and deliver it back to you.', sr: 'about pick-up and delivery' },
];

// The repair shop, a separate entity from the institute; emitted (with @context) on /repairs and /contact.
export const serviceCentreNode = {
  '@type': 'MobilePhoneStore',
  '@id': `${SITE}/#service-centre`,
  name: `${org.name} Service Centre`,
  url: `${SITE}/repairs`,
  image: org.image,
  telephone: org.phones,
  email: org.email,
  address: orgNode.address,
  geo,
  openingHoursSpecification: orgNode.openingHoursSpecification,
  parentOrganization: { '@id': `${SITE}/#org` },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Mobile phone repair services',
    itemListElement: services.map((x) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: x.title, description: x.text } })),
  },
};

// The flagship programme, then the three diploma names in level order. courses/data.ts builds the full course records on these.
export const courseNames = [
  'AI Integrated Smartphone Engineering',
  'Diploma in Smart Phone Engg',
  'Advanced Diploma in Smart Phone Engg',
  'Master Diploma in Smart Phone Engg',
] as const;

// Photos used on more than one page, defined once. Each has the alt text shown wherever it appears.
export type Img = { src: string; width: number; height: number; alt: string };
export const img = {
  institution: { src: '/assets/hero-institution.webp', width: 1600, height: 900, alt: 'Militia institute reception with the illuminated Militia logo' },
  lab: { src: '/assets/hero-lab.webp', width: 1600, height: 900, alt: 'Militia training lab with workbenches and microscopes' },
  board: { src: '/assets/hero-main.webp', width: 768, height: 512, alt: "Technician's gloved hand working a screwdriver on a phone's logic board" },
  service: { src: '/assets/division-service.webp', width: 1600, height: 900, alt: 'Inauguration of the Militia service centre with a traditional lamp lighting' },
  bench: { src: '/assets/student-featured.webp', width: 700, height: 700, alt: 'Technician repairing a phone board at a workbench' },
  graduate: { src: '/assets/student-2.webp', width: 700, height: 700, alt: 'Graduate receiving a certificate from the Militia director' },
  students: { src: '/assets/student-3.webp', width: 700, height: 700, alt: 'Two Militia students holding a certificate at the institute' },
} satisfies Record<string, Img>;

// Home page card copy.
export type Division = { photo: Img; tag: string; title: string; text: string; cta: string; href: string };
export const divisions: Division[] = [
  { photo: img.institution, tag: 'Training', title: 'Our institution', text: 'A professional training facility that teaches you smartphone hardware, software and diagnostics — so you can start your career as a mobile technician.', cta: 'View courses', href: '/courses' },
  { photo: img.service, tag: 'Repairs', title: 'Our service centre', text: 'A leading mobile phone service centre offering extraordinary service and repairs, using only high-quality parts.', cta: 'See repair services', href: '/repairs' },
];

export type StudentStory = { photo: Img; tag: string; tone: string; icon: string; title: string; text: string };
export const placement = { icon: 'brief', tag: 'Placement', title: 'Placement assistance', text: '100% placement assistance, with opportunities across Kerala, Bangalore and Tamil Nadu.' };
export const studentStories: StudentStory[] = [
  { photo: img.graduate, tag: 'Entrepreneur', tone: 'navy', icon: 'store', title: 'Start your own repair shop', text: 'Special training for entrepreneurs, plus help taking bank loans.' },
  { photo: img.students, tag: 'Hands-on', tone: 'blue', icon: 'wrench', title: 'Train in a full lab', text: 'Modern equipment for both hardware and software classes.' },
];

// Testimonials are managed in admin (Supabase `testimonials` table). This list is only the fallback
// shown if that read fails. The featured entry renders as the navy card; the rest form the scroll rail.
export const testimonials: Testimonial[] = [
  {
    featured: true,
    name: 'Manu',
    role: 'Student, Militia Institute',
    rating: 5,
    text: 'The teachers are knowledgeable and genuinely supportive, and the facilities are top-notch. I always felt guided at every step.',
  },
  {
    name: 'Kiran Sanker',
    role: 'Student, Militia Institute',
    rating: 5,
    text: 'The course was enjoyable from start to finish. Learning from experts in a modern lab made all the difference.',
  },
  {
    name: 'George Sam',
    role: 'Student, Militia Institute',
    rating: 5,
    text: 'Friendly staff and state-of-the-art facilities. The best place in Alappuzha to train as a mobile phone technician.',
  },
];

export const footerQuick: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About us', href: '/about' },
  { label: 'Services', href: '/repairs' },
  { label: 'Our institution', href: '/#divisions' },
  { label: 'Contact us', href: '/contact' },
];

export const footerExplore: NavItem[] = [
  { label: 'Courses', href: '/courses' },
  { label: 'Placements', href: '/placements' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Events', href: '/events' },
  { label: 'Blog', href: '/blog' },
  { label: 'Apply now', href: '/application' },
];
