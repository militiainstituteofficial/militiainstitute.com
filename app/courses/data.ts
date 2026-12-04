// Course data. Unknown facts show a "contact us" prompt until the client confirms them (see PRODUCT.md).
// The live site lists only the three course names; per-level fees, durations, eligibility and syllabus are unknown.
// To add a course: append an object to `courses` (spread `defaults`, set slug, name, level, summary, description,
// modules, image, seoTitle and metaDescription).
// feeInr / durationIso: set to a real value (INR number, ISO 8601 duration like 'P6M') to add `offers` /
// `hasCourseInstance` to the JSON-LD. While null they stay out of it.

import { courseNames, hours, img, waLink, type Faq, type Img } from '@/app/data';

export type CourseImage = Img;
export type Module = { title: string; text: string };

export type Course = {
  slug: string;
  name: string;
  level: 1 | 2 | 3;
  summary: string;
  /** Body paragraphs. */
  description: string[];
  /** The syllabus list. */
  modules: Module[];
  outcomes: string[];
  audience: string[];
  eligibility: string;
  duration: string;
  durationIso: string | null;
  fee: string;
  feeInr: number | null;
  /** Shown to readers; also the JSON-LD credential, since the certificate is confirmed as recognised. */
  certificate: string;
  image: CourseImage;
  faq: Faq[];
  /** 50 characters or fewer, no brand (the layout template adds " | Militia"). */
  seoTitle: string;
  /** Meta description, 120-155 characters, unique per course. */
  metaDescription: string;
};

const pending = {
  duration: 'Contact us for batch details',
  fee: 'Contact us for fees',
  eligibility: 'Contact us for details',
  syllabus: 'Level syllabus: contact us for details',
};

// Syllabus topics shown on the live site (PRODUCT.md). They are not split by level there.
export const syllabusTopics: { icon: string; title: string; text: string }[] = [
  { icon: 'wrench', title: 'Repairs', text: 'Screen replacement, battery replacement and water-damage repair.' },
  { icon: 'cpu', title: 'Disassembly', text: 'Taking devices apart and putting them back together, and handling replacement parts properly.' },
  { icon: 'refresh', title: 'Software troubleshooting', text: 'Factory reset, malware and virus removal, software updates, and fixing slow, freezing or crashing phones.' },
  { icon: 'phone2', title: 'iOS, Android and Windows', text: 'The operating systems and platforms used on smartphones, tablets and laptops.' },
];

// Shared by every course.
const defaults = {
  eligibility: pending.eligibility,
  duration: pending.duration,
  durationIso: null,
  fee: pending.fee,
  feeInr: null,
  certificate: 'Recognised certificate',
  audience: [
    'Young people who want to start a career as a mobile technician',
    'Technicians already working in the field who want to improve their skills',
    'Entrepreneurs who plan to open their own shop: special training is offered, with help taking bank loans',
  ],
  outcomes: [
    'Diagnose and repair a wide variety of mobile devices',
    'Replace screens and batteries, and handle water-damage repairs',
    'Troubleshoot software issues on iOS, Android and Windows devices',
    'Serve customers with high-quality, efficient service',
    'Placement assistance when you finish',
  ],
  faq: [
    { q: 'How much does the course cost?', a: 'We share the current fee on request. Message us on WhatsApp or call and we will tell you the fee for this course.' },
    { q: 'How long is the course?', a: 'Ask us on WhatsApp or by phone for the duration and current batch details.' },
    { q: 'Who can join?', a: 'The course suits people with varying levels of technical experience, from complete beginners to working technicians. Contact us for the exact eligibility.' },
    { q: 'Will I get a certificate?', a: 'Yes, you receive a recognised certificate. Ask us for the details of the awarding body.' },
    { q: 'Can I join from outside Mavelikara?', a: 'Yes. Militia is in Mavelikara, Alappuzha, within easy reach of Kayamkulam, Chengannur, Haripad, Thiruvalla, Pandalam and Pathanamthitta, and our smartphone repairing course is open to students from anywhere in Kerala. Message us on WhatsApp for batch timings.' },
    { q: 'Do I practise on real devices?', a: 'Yes. You train in a lab with modern equipment for hardware and software classes, attached to our working service centre in Mavelikara, with trainers who have experience at smartphone companies.' },
    { q: 'Is there placement help?', a: 'Yes, we offer placement assistance. We do not publish placement numbers until they are verified.' },
    { q: 'I want to open my own shop. Can you help?', a: 'Yes. We offer special training for entrepreneurs, including help with taking bank loans.' },
    { q: 'How do I apply?', a: `Use the application page, or message us on WhatsApp and we will guide you. We are open ${hours.spoken}.` },
  ] satisfies Faq[],
};

export const courses: Course[] = [
  {
    ...defaults,
    slug: 'diploma-in-smart-phone-engineering',
    name: courseNames[0],
    level: 1,
    summary: 'The first of three levels at Militia and the starting point of our mobile repair course: learn repair and software troubleshooting on real devices.',
    description: [
      'The Diploma in Smart Phone Engg is the first of Militia’s three diploma levels. Mobile technicians are in high demand as more people rely on their smartphones every day, and this course teaches the skills to repair and maintain them.',
      'You learn to troubleshoot software and hardware issues, replace parts and look after customers. You work with real devices in a classroom setting, and the course suits complete beginners as well as technicians who want to improve.',
    ],
    modules: [
      { title: 'Repairs', text: 'Screen replacement, battery replacement and water-damage repair.' },
      { title: 'Disassembly', text: 'Disassembling and reassembling devices, and handling and storing replacement parts.' },
      { title: 'Software troubleshooting', text: 'Resetting to factory settings, removing malware and viruses, updating software, and fixing slow performance, freezing and crashing.' },
      { title: 'iOS, Android and Windows', text: 'The operating systems and platforms used on smartphones, tablets and laptops.' },
      { title: 'Tools and equipment', text: 'Test equipment, soldering tools and diagnostic software.' },
    ],
    image: img.lab,
    seoTitle: 'Diploma in Smart Phone Engg: Mobile Repair Course',
    metaDescription: 'Level 1 mobile repair course in Mavelikara, Alappuzha: learn smartphone repair and software troubleshooting on real devices, with placement assistance.',
  },
  {
    ...defaults,
    slug: 'advanced-diploma-in-smart-phone-engineering',
    name: courseNames[1],
    level: 2,
    summary: 'The second of three levels of the Militia mobile repair course. Message us for the syllabus of this level.',
    description: [
      'The Advanced Diploma in Smart Phone Engg is the second of Militia’s three diploma levels, taught in the same lab, attached to a working phone service centre in Mavelikara.',
      'Message us and we will tell you what the current batch covers, along with the fee and duration.',
    ],
    modules: [{ title: pending.syllabus, text: 'Ask us on WhatsApp or by phone for the current syllabus.' }],
    image: img.board,
    seoTitle: 'Advanced Diploma in Smart Phone Engg, Mavelikara',
    metaDescription: 'Level 2 mobile repair course in Mavelikara, Alappuzha: advanced smartphone engineering training in a lab with trainers from smartphone companies.',
  },
  {
    ...defaults,
    slug: 'master-diploma-in-smart-phone-engineering',
    name: courseNames[2],
    level: 3,
    summary: 'The third and highest level of the Militia mobile repair course. Message us for the syllabus of this level.',
    description: [
      'The Master Diploma in Smart Phone Engg is the third and highest of Militia’s diploma levels, taught in a lab attached to a working phone service centre in Mavelikara.',
      'Message us and we will tell you what the current batch covers, along with the fee and duration.',
    ],
    modules: [{ title: pending.syllabus, text: 'Ask us on WhatsApp or by phone for the current syllabus.' }],
    image: img.institution,
    seoTitle: 'Master Diploma in Smart Phone Engg, Mavelikara',
    metaDescription: 'Level 3 mobile repair course in Mavelikara, Alappuzha: the highest smartphone engineering diploma, with placement assistance and bank-loan guidance.',
  },
];

export const getCourse = (slug: string) => courses.find((c) => c.slug === slug);
export const nextLevel = (c: Course) => courses.find((x) => x.level === c.level + 1);

export const enquiryHref = (c?: Course) =>
  waLink(c ? `Hi, I'd like to know about the ${c.name} course (fee, duration and next batch). Name: ` : "Hi, I'd like to know about your courses (fee, duration and next batch). Name: ");
export const APPLY = '/application';

// Fact rows on each level card of /courses.
export const compareFacts: { label: string; value: (c: Course) => string }[] = [
  { label: 'Duration', value: (c) => c.duration },
  { label: 'Fee', value: (c) => c.fee },
  { label: 'Eligibility', value: (c) => c.eligibility },
  { label: 'Certificate', value: (c) => c.certificate },
];

// "Why learn at Militia" bento on /courses: tile 0 is the featured navy panel; the rest fill the 6-column grid.
export const whyMilitia: { icon: string; title: string; text: string; span: string; tone: 'dark' | 'mist' | 'plain' }[] = [
  { icon: 'store', title: 'A working service centre', text: 'You train in a lab attached to a real phone service centre, on real devices, not demo units.', span: 'md:col-span-3 md:row-span-2', tone: 'dark' },
  { icon: 'users', title: 'Trainers from smartphone companies', text: 'Your trainers are working technicians with experience at smartphone companies.', span: 'md:col-span-3', tone: 'plain' },
  { icon: 'cpu', title: 'A lab with modern equipment', text: 'Hardware and software classes run in a lab with up-to-date tools and equipment.', span: 'md:col-span-3', tone: 'plain' },
  { icon: 'brief', title: 'Placement assistance', text: 'We help you find your first job once you finish.', span: 'md:col-span-2', tone: 'mist' },
  { icon: 'award', title: 'Training for entrepreneurs', text: 'Special training if you plan to open your own shop, including help with taking bank loans.', span: 'md:col-span-4', tone: 'plain' },
];
