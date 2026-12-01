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
export type Testimonial = { featured?: boolean; name: string; role: string; rating?: number; text: string; photo?: string };

// Name, address, phone, hours and socials: one source for the Footer and the home JSON-LD.
// TODO PIN code unknown: add to `org.postalCode` when confirmed.
export const org: Org = {
  name: 'Militia Smartphone Institute',
  url: SITE,
  logo: `${SITE}/assets/brand/militia-logo.png`,
  image: `${SITE}/assets/hero-institution.webp`,
  phones: ['+91 95626 60320', '+91 88919 80001'],
  email: 'militiamobilecare@gmail.com',
  streetAddress: '1st Floor, Palamootil Golden Complex, Pulimoodu Jn.',
  locality: 'Mavelikara',
  region: 'Kerala',
  district: 'Alappuzha',
  country: 'IN',
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  opens: '09:00',
  closes: '22:00',
  facebook: 'https://www.facebook.com/share/1CVRoFJLP2/',
  instagram: 'https://www.instagram.com/militiasmartphoneinstitute',
  youtube: 'https://www.youtube.com/@militiasmartphoneinstitute',
};
// TODO postalCode (PIN) unknown: omitted. TODO geo coordinates and Google Business Profile unknown: omitted.
// Shared by the home page (with @context) and /about (as mainEntity).
export const orgNode = {
  '@type': 'EducationalOrganization',
  name: org.name,
  url: org.url,
  logo: org.logo,
  image: org.image,
  telephone: org.phones[0],
  address: {
    '@type': 'PostalAddress',
    streetAddress: org.streetAddress,
    addressLocality: org.locality,
    addressRegion: org.region,
    addressCountry: org.country,
  },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: org.days, opens: org.opens, closes: org.closes }],
  sameAs: [org.facebook, org.instagram, org.youtube],
};
export const tel = (p: string) => `tel:${p.replace(/\s/g, '')}`;

// Ordered by visitor intent: courses first (primary goal), then events, trust, repairs, reading, contact.
// Home is reached via the logo.
export const navLinks: NavItem[] = [
  { label: 'Courses', href: '/courses' },
  { label: 'Events', href: '/events' },
  { label: 'About us', href: '/about' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Repairs', href: '/repairs' },
  { label: 'Blog', href: '/blog' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Contact', href: '/contact' },
];

export const features: Feature[] = [
  { icon: 'wrench', title: 'Hands-on training', text: 'Practice on real devices' },
  { icon: 'users', title: 'Expert trainers', text: 'Experience from smartphone companies' },
  { icon: 'cpu', title: 'Modern lab', text: 'Up-to-date tools & equipment' },
  { icon: 'shield', title: 'Quality repairs', text: 'High-quality parts, every time' },
];

export const facts: FactItem[] = [
  { icon: 'award', text: 'Recognised certificate' },
  { icon: 'brief', text: 'Placement assistance' },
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

export const services: Service[] = [
  { icon: 'phone2', title: 'Mobile servicing', text: 'Fast, reliable repairs for every kind of damage, at competitive prices.', sr: 'about mobile servicing' },
  { icon: 'refresh', title: 'Software updation', text: 'Software updates and fixes that keep your phone fast and running smoothly.', sr: 'about software updation' },
  { icon: 'lock', title: 'Mobile unlocking', text: 'Unlock codes for iPhone, Samsung, LG, HTC and other leading brands.', sr: 'about mobile unlocking' },
  { icon: 'truck', title: 'Pick-up & delivery', text: 'We collect your smartphone, repair it, and deliver it back to you.', sr: 'about pick-up and delivery' },
];

export const courses: string[] = [
  'Diploma in Smart Phone Engg',
  'Advanced Diploma in Smart Phone Engg',
  'Master Diploma in Smart Phone Engg',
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
  { label: 'Events', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Testimonials', href: '/testimonials' },
  { label: 'Blog', href: '/blog' },
  { label: 'Apply now', href: '/application' },
];
