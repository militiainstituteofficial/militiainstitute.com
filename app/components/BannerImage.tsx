import Image from 'next/image';

// A banner photo filling its (position: relative) parent, cropped by a focal point and zoom:
// x/y (0–100 %) pick which part of the photo stays in view, zoom (1–3) scales in around that point.
// The same numbers fit every frame shape, so one crop works for the desktop and phone layouts.
export default function BannerImage({ src, alt, x = 50, y = 50, zoom = 1, sizes, eager }: { src: string; alt: string; x?: number; y?: number; zoom?: number; sizes: string; eager?: boolean }) {
  return (
    <span style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <span style={{ position: 'absolute', inset: 0, transform: zoom === 1 ? undefined : `scale(${zoom})`, transformOrigin: `${x}% ${y}%` }}>
        <Image
          src={src} alt={alt} fill sizes={sizes} draggable={false}
          loading={eager ? 'eager' : undefined}
          unoptimized={src.startsWith('blob:')}
          style={{ objectFit: 'cover', objectPosition: `${x}% ${y}%` }}
        />
      </span>
    </span>
  );
}
