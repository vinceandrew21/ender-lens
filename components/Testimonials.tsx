'use client';

import { useState, type CSSProperties } from 'react';

type Testimonial = {
  quote: string;
  name: string;
  title: string;
  location: string;
};

const testimonials: Testimonial[] = [
  {
    quote:
      'Ender Lens transformed how we present listings. Our days-on-market dropped by 40% after switching to their photography.',
    name: 'Sarah Mitchell',
    title: "Principal Broker · Sotheby's International",
    location: 'New York, NY',
  },
  {
    quote:
      'The virtual tours are a game-changer. International buyers are making offers sight-unseen because they trust what they see.',
    name: 'James Hartwell',
    title: 'Senior Agent · Compass Real Estate',
    location: 'Los Angeles, CA',
  },
  {
    quote:
      'Professional, precise, and genuinely understands what sells a luxury property. Worth every penny — and then some.',
    name: 'Priya Nambiar',
    title: 'Developer · Meridian Group',
    location: 'Miami, FL',
  },
];

const arrowButtonStyle: CSSProperties = {
  width: 44,
  height: 44,
  border: '1px solid var(--border)',
  background: 'transparent',
  color: 'var(--text-muted)',
  fontSize: 18,
  cursor: 'pointer',
  transition: 'all 0.2s',
};

export default function Testimonials() {
  const [active, setActive] = useState(0);
  const t = testimonials[active]!;

  return (
    <section
      id="testimonials"
      style={{
        padding: '96px 56px',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg2)',
      }}
    >
      <div className="section-label reveal" style={{ marginBottom: 60 }}>
        Client Testimonials
      </div>

      <div style={{ position: 'relative', minHeight: 280, transition: 'all 0.4s' }}>
        <div style={{ position: 'relative', paddingLeft: 24, maxWidth: 820 }}>
          <div className="quote-mark">"</div>
          <p
            style={{
              fontFamily: 'var(--ff-display)',
              fontSize: 'clamp(22px, 3vw, 36px)',
              fontWeight: 400,
              lineHeight: 1.4,
              color: 'var(--text)',
              marginBottom: 40,
              position: 'relative',
              zIndex: 1,
              fontStyle: 'italic',
              paddingLeft: 20,
            }}
          >
            {t.quote}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, paddingLeft: 20 }}>
            <div
              style={{
                width: 48,
                height: 48,
                background: 'var(--bg3)',
                borderRadius: '50%',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              <div
                style={{ width: '100%', height: '100%', background: 'var(--accent)', opacity: 0.3 }}
              />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text)' }}>{t.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {t.title}
              </div>
              <div style={{ fontSize: 11, color: 'var(--accent)', marginTop: 2 }}>
                {t.location}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 48 }}>
        {testimonials.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            aria-label={`Show testimonial ${i + 1}`}
            style={{
              width: i === active ? 32 : 8,
              height: 8,
              background: i === active ? 'var(--accent)' : 'var(--border2)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
        <button
          onClick={() => setActive((active - 1 + testimonials.length) % testimonials.length)}
          aria-label="Previous testimonial"
          style={arrowButtonStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text)';
            e.currentTarget.style.borderColor = 'var(--text-muted)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.borderColor = 'var(--border)';
          }}
        >
          ←
        </button>
        <button
          onClick={() => setActive((active + 1) % testimonials.length)}
          aria-label="Next testimonial"
          style={arrowButtonStyle}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text)';
            e.currentTarget.style.borderColor = 'var(--text-muted)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.borderColor = 'var(--border)';
          }}
        >
          →
        </button>
      </div>
    </section>
  );
}
