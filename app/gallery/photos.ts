import { img, type Img } from '@/app/data';

export type Photo = { src: string; width: number; height: number; alt: string; caption: string; cat: string };

const photo = ({ src, width, height, alt }: Img, cat: string, caption: string): Photo => ({ src, width, height, alt, cat, caption });

// Sample set from the site's own photos (defined once in app/data.ts). Add a photo by adding a row: any aspect ratio
// (the real width/height come from the img entry; h-auto keeps each image's own shape in the masonry).
export const photos: Photo[] = [
  photo(img.lab, 'Lab', 'The training lab'),
  photo(img.bench, 'Lab', 'Board-level repair at the bench'),
  photo(img.graduate, 'Students', 'Certificate day'),
  photo(img.institution, 'Institute', 'Reception at the institute'),
  photo(img.board, 'Lab', 'Hands-on with a logic board'),
  photo(img.students, 'Students', 'Students with their certificate'),
  photo(img.service, 'Institute', 'Opening of the service centre'),
];
