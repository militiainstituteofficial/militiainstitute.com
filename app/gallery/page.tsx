import Shell, { JsonLd } from '@/app/components/Shell';
import { H2, PrimaryButton, Section, Wrap } from '@/app/components/ui';
import Gallery from '@/app/gallery/Gallery';
import { img } from '@/app/data';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { getGalleryPhotos } from '@/app/lib/gallery';
import { pageMeta } from '@/app/lib/meta';

const title = 'Gallery: Smartphone Engineering Training Lab in Kerala';
const description = 'Photos of the Militia mobile repair training lab, the phone service centre and our students in Mavelikara, Alappuzha, Kerala. Tap a photo to enlarge.';

export const metadata = pageMeta({ title, description, path: '/gallery', image: img.lab.src });

export default async function GalleryPage() {
  const photos = await getGalleryPhotos();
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
            {photos.length > 0 ? <Gallery photos={photos} /> : (
              <div className="reveal grid gap-6 rounded-card bg-lab p-8 md:grid-cols-12 md:items-center md:p-16">
                <div className="md:col-span-7">
                  <H2>Photos coming soon</H2>
                  <p className="mt-4 max-w-prose text-lead text-body">We are putting the gallery together. Until then, visit the lab in Mavelikara and see it in person.</p>
                </div>
                <div className="md:col-span-5 md:justify-self-end">
                  <PrimaryButton href="/contact">Plan a visit</PrimaryButton>
                </div>
              </div>
            )}
          </div>
        </Wrap>
      </Section>
    </Shell>
  );
}
