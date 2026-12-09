import Image from 'next/image';
import Icon from '@/app/components/Icon';
import NavLink from '@/app/components/NavLink';
import { placementPartners } from '@/app/data';

// Optical sizing: every logo gets about the same ink area, so wide wordmarks and square marks look equally heavy.
const AREA = 5000;
const logoH = (w: number, h: number) => Math.min(56, Math.round(Math.sqrt(AREA / (w / h))));

const groups = [
  { id: 'brand', title: 'Smartphone brands' },
  { id: 'retail', title: 'Retail & service partners' },
] as const;

// bare: no link to /placements, for the placements page itself.
export default function PlacementPartners({ bare = false }: { bare?: boolean }) {
  return (
    <section data-place="partners" className="section partners" id="placement-partners" aria-labelledby="partners-title">
      <div className="container partners__wrap">
        <div className="partners__intro">
          <p className="partners__eyebrow reveal">Where our students work</p>
          <h2 className="h2 split" id="partners-title">Our Placement Partners</h2>
          <p className="lead reveal">Leading mobile brands and retailers that offer opportunities to our students.</p>
          <dl className="partners__stats reveal">
            <div><dt>Hiring partners</dt><dd>{placementPartners.length}</dd></div>
            <div><dt>Placement assistance</dt><dd>100%</dd></div>
          </dl>
          {!bare && <div className="partners__cta reveal"><NavLink className="btn" href="/placements">Placement support <Icon name="arrow" /></NavLink></div>}
        </div>
        <div className="partners__panel reveal">
          {groups.map((g) => (
            <div className="partners__group" key={g.id}>
              <h3>{g.title}</h3>
              <ul className={`partners__grid partners__grid--${g.id}`}>
                {placementPartners.filter((p) => p.group === g.id).map((p) => (
                  <li className="partner" key={p.name}>
                    <Image src={p.src} alt={p.name} width={p.width} height={p.height} sizes="140px" style={{ '--h': logoH(p.width, p.height) } as React.CSSProperties} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
