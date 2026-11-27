import type { Metadata } from 'next';
import Shell from '@/app/blog/Shell';
import { Section, Wrap } from '@/app/events/ui';
import Gallery from '@/app/gallery/Gallery';
import { photos } from '@/app/gallery/photos';
import { org } from '@/app/data';

const title = 'Gallery: inside the Militia lab and institute';
const description = 'Photos from the Militia training lab, the service centre and our students in Mavelikara.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/gallery' },
  openGraph: { type: 'website', siteName: org.name, locale: 'en_IN', title: `${title} | ${org.name}`, description, url: '/gallery', images: ['/assets/hero-lab.webp'] },
};

export default function GalleryPage() {
  return (
    <Shell>
      <Section aria-labelledby="gallery-title" className="pt-10 md:pt-16">
        <Wrap>
          <div className="grid gap-5 md:grid-cols-12 md:items-end md:gap-12">
            <h1 id="gallery-title" className="split text-display text-balance text-ink md:col-span-7">Our gallery</h1>
            <p className="reveal max-w-prose text-lead text-body md:col-span-5">The benches, the service centre and the students who trained here. Tap a photo to see it full size.</p>
          </div>
          <div className="mt-10">
            <Gallery photos={photos} />
          </div>
        </Wrap>
      </Section>
    </Shell>
  );
}
