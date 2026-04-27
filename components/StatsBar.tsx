const stats = [
  { val: '500+', label: 'Properties Shot' },
  { val: '12', label: 'Cities Covered' },
  { val: '98%', label: 'Client Retention' },
  { val: '24h', label: 'Turnaround' },
];

export default function StatsBar() {
  return (
    <div
      style={{
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        overflow: 'hidden',
      }}
    >
      {stats.map((s, i) => (
        <div
          key={i}
          className="reveal"
          style={{
            padding: '36px 56px',
            borderRight: i < 3 ? '1px solid var(--border)' : 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--ff-display)',
              fontWeight: 900,
              fontSize: 44,
              color: 'var(--text)',
              letterSpacing: '-0.03em',
              lineHeight: 1,
            }}
          >
            {s.val}
          </span>
          <span
            style={{
              fontSize: 11,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              fontWeight: 500,
            }}
          >
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}
