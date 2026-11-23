import Image from 'next/image';
import Marquee from '@/app/components/Marquee';
import { brands } from '@/app/data';

export default function Brands() {
  return (
    <section className="brands" aria-label="Brands we service">
      <div className="container">
        <div className="brands__panel reveal">
          <p className="brands__label">We service &amp; train on<br /> all major brands</p>
          <Marquee>
            {/* Second set is a decorative duplicate so the track loops seamlessly */}
            {[false, true].map((dup) => (
              <ul className="marquee__set" aria-hidden={dup ? 'true' : undefined} key={String(dup)}>
                {brands.map((b) => (
                  <li key={b.name}><Image src={b.src} alt={dup ? '' : b.name} width={118} height={44} sizes="118px" /></li>
                ))}
              </ul>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
