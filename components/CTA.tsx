'use client';

import { useState, type CSSProperties, type FormEvent } from 'react';

const contactBlocks: ReadonlyArray<readonly [string, string, string]> = [
  ['📍', 'Service Areas', 'Metro Manila'],
  ['⏱', 'Turnaround', '48h photo delivery · 48h virtual tour delivery'],
  ['📞', 'Direct Line', '09770952042'],
];

const labelStyle: CSSProperties = {
  fontSize: 10,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: 'var(--text-muted)',
  display: 'block',
  marginBottom: 8,
};

type FormState = {
  name: string;
  email: string;
  phone: string;
  type: string;
  message: string;
};

export default function CTA() {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    phone: '',
    type: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.name && formData.email) setSubmitted(true);
  };

  return (
    <section id="contact" style={{ padding: '96px 56px', borderTop: '1px solid var(--border)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }}>
        <div>
          <div className="section-label reveal" style={{ marginBottom: 24 }}>
            Book a Shoot
          </div>
          <h2 className="headline-lg reveal reveal-delay-1" style={{ marginBottom: 32 }}>
            READY TO
            <br />
            <em className="serif">Elevate your listing?</em>
          </h2>
          <p
            className="reveal reveal-delay-2"
            style={{ color: 'var(--text-muted)', fontSize: 15, lineHeight: 1.8, marginBottom: 44 }}
          >
            Tell us about your property. We'll get back to you within 24 hours with a tailored
            quote and available dates.
          </p>
          <div className="reveal reveal-delay-3">
            {contactBlocks.map(([icon, label, val]) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  gap: 18,
                  marginBottom: 24,
                  paddingBottom: 24,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <span style={{ fontSize: 18 }}>{icon}</span>
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: 'var(--text)',
                      marginBottom: 4,
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                    {val}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className="reveal reveal-delay-2"
          style={{ border: '1px solid var(--border)', padding: '48px 40px', background: 'var(--bg2)' }}
        >
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <div
                style={{
                  fontFamily: 'var(--ff-display)',
                  fontSize: 40,
                  fontWeight: 900,
                  color: 'var(--accent)',
                  marginBottom: 16,
                }}
              >
                ✓
              </div>
              <div
                style={{
                  fontFamily: 'var(--ff-display)',
                  fontSize: 24,
                  fontWeight: 700,
                  color: 'var(--text)',
                  marginBottom: 12,
                }}
              >
                Request Received
              </div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                We'll be in touch within 24 hours.
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div
                style={{
                  fontSize: 13,
                  letterSpacing: '0.08em',
                  fontWeight: 600,
                  color: 'var(--text)',
                  marginBottom: 28,
                  textTransform: 'uppercase',
                }}
              >
                Booking Request
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 16,
                  marginBottom: 16,
                }}
              >
                <div>
                  <label style={labelStyle}>Name *</label>
                  <input
                    className="contact-input"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label style={labelStyle}>Email *</label>
                  <input
                    className="contact-input"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Phone</label>
                <input
                  className="contact-input"
                  placeholder="+1 (000) 000 0000"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Property Type</label>
                <select
                  className="contact-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="">Select a property type</option>
                  <option>Residential</option>
                  <option>Luxury Estate</option>
                  <option>Commercial</option>
                  <option>Airbnb / Short-term Rental</option>
                  <option>New Development</option>
                  <option>Architectural</option>
                </select>
              </div>
              <div style={{ marginBottom: 28 }}>
                <label style={labelStyle}>Message</label>
                <textarea
                  className="contact-input"
                  rows={4}
                  placeholder="Tell us about your property, preferred dates, and any special requirements..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <button
                type="submit"
                className="btn-book"
                style={{ width: '100%', padding: '16px', fontSize: 12, letterSpacing: '0.18em' }}
              >
                Submit Booking Request →
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
