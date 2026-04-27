import Placeholder from './Placeholder';
import { heroPhotos } from '@/lib/photos';

const portfolioItems = [
  { label: 'Penthouse · Manhattan', tag: 'LUXURY', h: 220, src: heroPhotos[0] },
  { label: 'Coastal Villa · Malibu', tag: 'RESIDENTIAL', h: 170, src: heroPhotos[1] },
  { label: 'Downtown Loft · NYC', tag: 'LUXURY', h: 200, src: heroPhotos[2] },
  { label: 'Office HQ · Chicago', tag: 'COMMERCIAL', h: 160, src: heroPhotos[3] },
  { label: 'Architectural Res · LA', tag: 'ARCHITECTURAL', h: 190, src: heroPhotos[4] },
  { label: 'Airbnb Suite · Austin', tag: 'AIRBNB', h: 160, src: heroPhotos[5] },
];

type HeroProps = {
  onBook: () => void;
};

export default function Hero({ onBook }: HeroProps) {
  return (
    <section
      id="hero"
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 0,
        padding: '120px 56px 80px',
        alignItems: 'center',
      }}
    >
      <div style={{ paddingRight: 60 }}>
        <div className="section-label reveal" style={{ marginBottom: 36 }}>
          Real Estate Photography
        </div>
        <h1 className="headline-xl reveal reveal-delay-1" style={{ marginBottom: 32 }}>
          WE MAKE
          <br />
          SPACES
          <br />
          <em className="serif">Unforgettable.</em>
        </h1>
        <p
          className="reveal reveal-delay-2"
          style={{
            color: 'var(--text-muted)',
            maxWidth: 400,
            fontSize: 16,
            lineHeight: 1.7,
            marginBottom: 44,
          }}
        >
          Premium photography and immersive 3D virtual tours for agents and developers who refuse
          to settle for ordinary.
        </p>
        <div
          className="reveal reveal-delay-3"
          style={{ display: 'flex', gap: 16, alignItems: 'center' }}
        >
          <button
            className="btn-book"
            onClick={onBook}
            style={{ fontSize: 12, letterSpacing: '0.16em', padding: '14px 34px' }}
          >
            Book a Shoot →
          </button>
          <a
            href="#virtual-tours"
            style={{
              color: 'var(--text-muted)',
              fontSize: 12,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              fontWeight: 500,
            }}
          >
            See Virtual Tours
          </a>
        </div>
      </div>

      <div
        className="reveal reveal-delay-2"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gridTemplateRows: 'auto auto',
          gap: 8,
        }}
      >
        {portfolioItems.map((item, i) => (
          <Placeholder
            key={i}
            label={item.label}
            tag={item.tag}
            src={item.src}
            style={{ height: item.h }}
          />
        ))}
      </div>
    </section>
  );
}
