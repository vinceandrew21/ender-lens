import Placeholder from './Placeholder';
import { portraitPhoto } from '@/lib/photos';

const stats: ReadonlyArray<readonly [string, string]> = [
  ['10+', 'Years of Experience'],
  ['500+', 'Properties Captured'],
  ['12', 'Cities Active'],
  ['4.9★', 'Average Client Rating'],
];

export default function About() {
  return (
    <section
      id="about"
      style={{
        padding: '96px 56px',
        borderTop: '1px solid var(--border)',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 80,
        alignItems: 'center',
      }}
    >
      <div>
        <Placeholder
          label="Ender — Lead Photographer"
          tag="PORTRAIT"
          src={portraitPhoto}
          style={{ height: 560 }}
        />
      </div>
      <div>
        <div className="section-label reveal" style={{ marginBottom: 24 }}>
          Behind the Lens
        </div>
        <h2 className="headline-lg reveal reveal-delay-1" style={{ marginBottom: 32 }}>
          PRECISION IS
          <br />
          <em className="serif">a practice.</em>
        </h2>
        <p
          className="reveal reveal-delay-2"
          style={{ color: 'var(--text-muted)', fontSize: 16, lineHeight: 1.8, marginBottom: 24 }}
        >
          Ender Lens was built on the belief that great real estate photography isn't just about
          cameras — it's about understanding space, light, and the story a home has to tell.
        </p>
        <p
          className="reveal reveal-delay-3"
          style={{ color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.8, marginBottom: 44 }}
        >
          With over a decade shooting properties across 12 cities — from compact city apartments to
          sprawling luxury estates — we bring a cinematic eye and an architectural sensibility to
          every listing.
        </p>
        <div
          className="reveal reveal-delay-4"
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}
        >
          {stats.map(([v, l]) => (
            <div key={l} style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
              <div
                style={{
                  fontFamily: 'var(--ff-display)',
                  fontSize: 36,
                  fontWeight: 900,
                  color: 'var(--text)',
                  letterSpacing: '-0.03em',
                  lineHeight: 1,
                }}
              >
                {v}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginTop: 6,
                }}
              >
                {l}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
