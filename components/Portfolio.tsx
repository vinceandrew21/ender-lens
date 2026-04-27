'use client';

import { useState } from 'react';
import Placeholder from './Placeholder';
import { portfolioPhotos } from '@/lib/photos';

type Filter = 'all' | 'residential' | 'luxury' | 'commercial' | 'airbnb' | 'architectural';

const filters: Filter[] = ['all', 'residential', 'luxury', 'commercial', 'airbnb', 'architectural'];

type Item = {
  label: string;
  sub: string;
  type: Exclude<Filter, 'all'>;
  h: number;
};

const items: Item[] = [
  { label: 'Penthouse Terrace · Manhattan', sub: '4 BR · 3,200 sqft', type: 'luxury', h: 340 },
  { label: 'Modern Family Home · Miami', sub: '5 BR · 4,100 sqft', type: 'residential', h: 220 },
  { label: 'Corporate HQ Lobby · Chicago', sub: '12,000 sqft · Commercial', type: 'commercial', h: 280 },
  { label: 'Clifftop Villa · Malibu', sub: '6 BR · 5,800 sqft', type: 'luxury', h: 400 },
  { label: 'Designer Airbnb · Nashville', sub: '3 BR · 2,100 sqft', type: 'airbnb', h: 260 },
  { label: 'Glass House Residence · LA', sub: '4 BR · Architectural', type: 'architectural', h: 320 },
  { label: 'Historic Brownstone · Brooklyn', sub: '4 BR · 2,800 sqft', type: 'residential', h: 280 },
  { label: 'Luxury Condo · Boston', sub: '2 BR · 1,600 sqft', type: 'luxury', h: 240 },
  { label: 'Boutique Loft · Austin', sub: 'Studio · Airbnb', type: 'airbnb', h: 300 },
  { label: 'New Dev Tower · Seattle', sub: '80 Units · Architectural', type: 'architectural', h: 360 },
  { label: 'Office Park · Houston', sub: '45,000 sqft', type: 'commercial', h: 220 },
  { label: 'Mediterranean Estate · Tampa', sub: '7 BR · 7,200 sqft', type: 'luxury', h: 300 },
];

export default function Portfolio() {
  const [activeFilter, setActiveFilter] = useState<Filter>('all');
  const visible = activeFilter === 'all' ? items : items.filter((i) => i.type === activeFilter);

  return (
    <section id="work" style={{ padding: '96px 56px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: 56,
        }}
      >
        <div>
          <div className="section-label reveal" style={{ marginBottom: 20 }}>
            Our Work
          </div>
          <h2 className="headline-lg reveal reveal-delay-1">
            A PORTFOLIO
            <br />
            <em className="serif">Built on precision.</em>
          </h2>
        </div>
        <div
          className="reveal reveal-delay-2"
          style={{
            fontSize: 14,
            color: 'var(--text-muted)',
            maxWidth: 320,
            textAlign: 'right',
            lineHeight: 1.7,
          }}
        >
          Every image is crafted to position your property at its absolute best — across every
          format and platform.
        </div>
      </div>

      <div
        className="reveal"
        style={{ display: 'flex', gap: 8, marginBottom: 40, flexWrap: 'wrap' }}
      >
        {filters.map((f) => (
          <button
            key={f}
            className={`filter-tab${activeFilter === f ? ' active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="masonry">
        {visible.map((item) => (
          <div
            key={item.label + activeFilter}
            className="masonry-item"
            style={{ cursor: 'pointer' }}
            onMouseEnter={(e) => {
              const ph = e.currentTarget.querySelector<HTMLElement>('.ph');
              if (ph) ph.style.opacity = '0.85';
            }}
            onMouseLeave={(e) => {
              const ph = e.currentTarget.querySelector<HTMLElement>('.ph');
              if (ph) ph.style.opacity = '1';
            }}
          >
            <Placeholder
              label={item.label}
              tag={item.type.toUpperCase()}
              src={portfolioPhotos[item.label]}
              style={{ height: item.h, transition: 'opacity 0.2s' }}
            />
            <div
              style={{
                padding: '12px 0 4px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--text)', fontWeight: 500 }}>
                {item.label}
              </span>
              <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.08em' }}>
                {item.sub}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
