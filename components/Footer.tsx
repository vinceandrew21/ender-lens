import Logo from './Logo';

const links = ['Privacy', 'Terms', 'Instagram', 'Contact'];

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        padding: '40px 56px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <Logo size={20} strokeColor="var(--text-muted)" />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          © 2026 Ender Lens. All rights reserved.
        </span>
      </div>
      <div style={{ display: 'flex', gap: 32 }}>
        {links.map((l) => (
          <a
            key={l}
            href="#"
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              textDecoration: 'none',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            {l}
          </a>
        ))}
      </div>
    </footer>
  );
}
