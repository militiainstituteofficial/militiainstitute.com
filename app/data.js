const SITE = 'https://www.militiainstitute.com';

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About us', href: `${SITE}/about` },
  { label: 'Services', href: '/#services' },
  { label: 'Institution', href: '/#divisions' },
  { label: 'Courses', href: `${SITE}/courses` },
  { label: 'Events', href: '/events' },
  { label: 'Blog', href: `${SITE}/blog` },
  { label: 'Contact', href: '/#contact' },
];

export const features = [
  { icon: 'wrench', title: 'Hands-on training', text: 'Practice on real devices' },
  { icon: 'users', title: 'Expert trainers', text: 'Experience from smartphone companies' },
  { icon: 'cpu', title: 'Modern lab', text: 'Up-to-date tools & equipment' },
  { icon: 'shield', title: 'Quality repairs', text: 'High-quality parts, every time' },
];

export const facts = [
  { icon: 'award', text: 'Recognised certificate' },
  { icon: 'brief', text: 'Placement assistance' },
  { icon: 'cal', text: 'Since 2017' },
];

export const brands = [
  { name: 'iPhone', src: '/assets/brand-iphone.png' },
  { name: 'Samsung', src: '/assets/brand-samsung.png' },
  { name: 'Xiaomi', src: '/assets/brand-xiaomi.png' },
  { name: 'Oppo', src: '/assets/brand-oppo.png' },
  { name: 'HTC', src: '/assets/brand-htc.png' },
  { name: 'Nokia', src: '/assets/brand-nokia.png' },
];

export const services = [
  { icon: 'phone2', title: 'Mobile servicing', text: 'Fast, reliable repairs for every kind of damage, at competitive prices.', sr: 'about mobile servicing' },
  { icon: 'refresh', title: 'Software updation', text: 'Software updates and fixes that keep your phone fast and running smoothly.', sr: 'about software updation' },
  { icon: 'lock', title: 'Mobile unlocking', text: 'Unlock codes for iPhone, Samsung, LG, HTC and other leading brands.', sr: 'about mobile unlocking' },
  { icon: 'truck', title: 'Pick-up & delivery', text: 'We collect your smartphone, repair it, and deliver it back to you.', sr: 'about pick-up and delivery' },
];

export const courses = [
  'Diploma in Smart Phone Engg',
  'Advanced Diploma in Smart Phone Engg',
  'Master Diploma in Smart Phone Engg',
];

// Testimonials: one object per entry. To add one, append an object.
// The first entry with `featured: true` renders as the navy card; the rest form the scroll rail
// (its controls hide themselves while the rail fits without scrolling).
// The avatar letter is the first letter of `name`.
export const testimonials = [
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

export const footerQuick = [
  { label: 'Home', href: '/' },
  { label: 'About us', href: `${SITE}/about` },
  { label: 'Services', href: '/#services' },
  { label: 'Our institution', href: '/#divisions' },
  { label: 'Contact us', href: '/#contact' },
];

export const footerExplore = [
  { label: 'Courses', href: `${SITE}/courses` },
  { label: 'Events', href: '/events' },
  { label: 'Gallery', href: '/#students' },
  { label: 'Testimonials', href: '/#testimonials' },
  { label: 'Blog', href: `${SITE}/blog` },
  { label: 'Apply now', href: `${SITE}/application` },
];
