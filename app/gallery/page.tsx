import Shell, { JsonLd } from '@/app/components/Shell';
import { Section, Wrap } from '@/app/components/ui';
import Gallery from '@/app/gallery/Gallery';
import { photos } from '@/app/gallery/photos';
import { img } from '@/app/data';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { pageMeta } from '@/app/lib/meta';

const title = 'Gallery: Smartphone Engineering Training Lab in Kerala';
const description = 'Photos of the Militia mobile repair training lab, the phone service centre and our students in Mavelikara, Alappuzha, Kerala. Tap a photo to enlarge.';

export const metadata = pageMeta({ title, description, path: '/gallery', image: img.lab.src });

export default function GalleryPage() {
  return (
    <Shell>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }])} />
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
