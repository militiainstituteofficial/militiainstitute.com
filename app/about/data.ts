import { hours } from '@/app/data';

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
