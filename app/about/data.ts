import { hours, type Img } from '@/app/data';

export const keyFacts: { label: string; value: string }[] = [
  { label: 'Operating', value: 'Since 2017' },
  { label: 'Students trained', value: '1,000+' },
  { label: 'Diploma levels', value: '3' },
  { label: 'Open', value: `${hours.days}, ${hours.time}` },
  { label: 'Placement', value: '100% assistance' },
  { label: 'Brands serviced', value: 'All major' }, // live About: "all branded smartphones and also base models"
];

export const principles: { title: string; text: string }[] = [
  { title: 'Hands-on first', text: 'Classes run in a lab with modern equipment, so you spend your time on the bench, not just in a classroom.' },
  { title: 'Real devices', text: 'You work on real phones from brands such as iPhone, Samsung, Xiaomi, Oppo, HTC and Nokia.' },
  { title: 'Working technicians', text: 'Your trainers have experience at smartphone companies, and the service centre shows how the job is done every day.' },
  { title: 'Support for your career', text: 'We offer placement assistance, and special training for entrepreneurs, including help with taking bank loans.' },
];

// Add a person: 800x1000 photo in /public/assets/team, then one line in directors or faculty.
export const directors: { name: string; role: string; photo: Img }[] = [
  { name: 'Bineesh Thomas', role: 'Managing Director', photo: { src: '/assets/team/bineesh-thomas.webp', width: 800, height: 1000, alt: 'Portrait of Bineesh Thomas' } },
  { name: 'Binu K Balan', role: 'Director', photo: { src: '/assets/team/binu-k-balan.webp', width: 800, height: 1000, alt: 'Portrait of Binu K Balan' } },
];

// Most experienced first.
export const faculty: { name: string; years: number; photo: Img }[] = [
  { name: 'Hareesh M', years: 15, photo: { src: '/assets/team/hareesh-m.webp', width: 800, height: 1000, alt: 'Portrait of Hareesh M' } },
  { name: 'Anoop S', years: 5, photo: { src: '/assets/team/anoop-s.webp', width: 800, height: 1000, alt: 'Portrait of Anoop S' } },
  { name: 'Ann Mary William', years: 5, photo: { src: '/assets/team/ann-mary-william.webp', width: 800, height: 1000, alt: 'Portrait of Ann Mary William' } },
];
