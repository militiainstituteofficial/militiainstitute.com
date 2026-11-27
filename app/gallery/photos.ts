export type Photo = { src: string; alt: string; caption: string; cat: string };

// Sample set from the site's own photos. Add a photo by adding a row: any size or aspect ratio,
// no dimensions needed (width/height 0 + h-auto lets each image keep its own shape in the masonry).
export const photos: Photo[] = [
  { src: '/assets/hero-lab.webp', cat: 'Lab', caption: 'The training lab', alt: 'Militia training lab with workbenches and microscopes' },
  { src: '/assets/student-featured.webp', cat: 'Lab', caption: 'Board-level repair at the bench', alt: 'Technician repairing a phone board at a workbench' },
  { src: '/assets/student-2.webp', cat: 'Students', caption: 'Certificate day', alt: 'Graduate receiving a certificate from the Militia director' },
  { src: '/assets/hero-institution.webp', cat: 'Institute', caption: 'Reception at the institute', alt: 'Militia institute reception with the illuminated Militia logo' },
  { src: '/assets/hero-main.webp', cat: 'Lab', caption: 'Hands-on with a logic board', alt: "Technician's gloved hand working a screwdriver on a phone's logic board" },
  { src: '/assets/student-3.webp', cat: 'Students', caption: 'Students with their certificate', alt: 'Two Militia students holding a certificate at the institute' },
  { src: '/assets/division-service.webp', cat: 'Institute', caption: 'Opening of the service centre', alt: 'Inauguration of the Militia service centre with a traditional lamp lighting' },
];
