'use client';

import { useRef, useState, type MouseEvent } from 'react';

type RoomId = 'living' | 'kitchen' | 'master' | 'study' | 'terrace';

type Room = { id: RoomId; name: string; area: string };
type Hotspot = { x: number; y: number; label: string };

const rooms: Room[] = [
  { id: 'living', name: 'Living Room', area: '520 sqft' },
  { id: 'kitchen', name: 'Kitchen', area: '290 sqft' },
  { id: 'master', name: 'Master Suite', area: '440 sqft' },
  { id: 'study', name: 'Home Study', area: '210 sqft' },
  { id: 'terrace', name: 'Terrace', area: '680 sqft' },
];

const hotspotsByRoom: Record<RoomId, Hotspot[]> = {
  living: [
    { x: 28, y: 48, label: 'Custom Millwork' },
    { x: 62, y: 38, label: 'Floor-to-Ceiling Windows' },
    { x: 78, y: 60, label: 'Italian Marble Flooring' },
  ],
  kitchen: [
    { x: 35, y: 42, label: 'Sub-Zero Appliances' },
    { x: 68, y: 55, label: 'Waterfall Island' },
  ],
  master: [
    { x: 22, y: 52, label: 'Walk-in Closet →' },
    { x: 55, y: 35, label: 'En-suite Bath' },
    { x: 80, y: 58, label: 'Private Balcony →' },
  ],
  study: [
    { x: 40, y: 45, label: 'Built-in Shelving' },
    { x: 72, y: 52, label: 'City View' },
  ],
  terrace: [
    { x: 30, y: 40, label: 'Outdoor Kitchen' },
    { x: 58, y: 30, label: 'Skyline View' },
    { x: 82, y: 55, label: 'Infinity Edge Pool' },
  ],
};

const roomColors: Record<RoomId, [string, string, string]> = {
  living: ['#1c1a18', '#2a2620', '#1a1916'],
  kitchen: ['#1a1c1c', '#222624', '#181a1a'],
  master: ['#1c1a1e', '#242028', '#1a1820'],
  study: ['#1a1c18', '#222420', '#181a16'],
  terrace: ['#0c1218', '#101824', '#080e14'],
};

type FloorPlanRoom = { id: RoomId; x: number; y: number; w: number; h: number; label: string };

const fpRooms: FloorPlanRoom[] = [
  { id: 'living', x: 8, y: 8, w: 50, h: 48, label: 'LR' },
  { id: 'kitchen', x: 60, y: 8, w: 36, h: 32, label: 'KT' },
  { id: 'master', x: 8, y: 60, w: 44, h: 36, label: 'MR' },
  { id: 'study', x: 60, y: 44, w: 36, h: 28, label: 'ST' },
  { id: 'terrace', x: 56, y: 75, w: 40, h: 22, label: 'TR' },
];

const features = ['360° Coverage', 'Virtual Staging', 'HD Download', 'Embed Share'];

const featureStrip = [
  { n: 'Immersive 360°', d: 'Browser-based, no app download required. Works on any device.' },
  { n: 'Virtual Staging', d: 'AI-powered furniture and décor staging in 24 hours.' },
  { n: 'Instant Embed', d: 'One line of code to embed your tour on any website or listing.' },
  { n: 'Analytics', d: 'Track time-spent per room and total engagement per listing.' },
];

export default function VirtualTour() {
  const [activeRoom, setActiveRoom] = useState<RoomId>('living');
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);
  const [panX, setPanX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{ x: number; startPan: number } | null>(null);
  const viewRef = useRef<HTMLDivElement | null>(null);

  const handleMouseDown = (e: MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX, startPan: panX };
  };
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !dragStart.current) return;
    const dx = (e.clientX - dragStart.current.x) * 0.3;
    setPanX(Math.max(-30, Math.min(30, dragStart.current.startPan + dx)));
  };
  const handleMouseUp = () => {
    setIsDragging(false);
    dragStart.current = null;
  };

  const colors = roomColors[activeRoom];
  const hotspots = hotspotsByRoom[activeRoom];

  return (
    <section
      id="virtual-tours"
      style={{ padding: '96px 56px', borderTop: '1px solid var(--border)' }}
    >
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
            3D Virtual Tours
          </div>
          <h2 className="headline-lg reveal reveal-delay-1">
            STEP INSIDE
            <br />
            <em className="serif">Before you arrive.</em>
          </h2>
        </div>
        <p
          className="reveal reveal-delay-2"
          style={{
            color: 'var(--text-muted)',
            maxWidth: 340,
            fontSize: 15,
            lineHeight: 1.7,
            textAlign: 'right',
          }}
        >
          Immersive, browser-based 360° walkthroughs. Let buyers explore every room, every angle —
          from anywhere in the world.
        </p>
      </div>

      <div
        className="reveal tour-shell"
        style={{ border: '1px solid var(--border)', overflow: 'hidden', background: 'var(--bg2)' }}
      >
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--bg3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {['#ff5f57', '#ffbd2e', '#28ca41'].map((c) => (
                <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
              ))}
            </div>
            <span
              style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                letterSpacing: '0.1em',
                fontFamily: 'monospace',
              }}
            >
              ender-lens-tours / penthouse-manhattan
            </span>
          </div>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <span
              style={{
                fontSize: 10,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: 'var(--accent)',
              }}
            >
              ● LIVE TOUR
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Penthouse · Manhattan · 3,200 sqft
            </span>
          </div>
        </div>

        <div
          className="tour-grid"
          style={{ display: 'grid', gridTemplateColumns: '200px 1fr 160px', height: 540 }}
        >
          <div style={{ borderRight: '1px solid var(--border)', overflow: 'auto' }}>
            <div
              style={{
                padding: '16px 16px 10px',
                fontSize: 9,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                fontWeight: 600,
              }}
            >
              Rooms
            </div>
            {rooms.map((r) => (
              <div
                key={r.id}
                onClick={() => {
                  setActiveRoom(r.id);
                  setActiveHotspot(null);
                }}
                style={{
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  background: activeRoom === r.id ? 'var(--bg3)' : 'transparent',
                  borderLeft:
                    activeRoom === r.id ? '2px solid var(--accent)' : '2px solid transparent',
                  transition: 'all 0.2s',
                }}
              >
                <div className="room-thumb" />
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 500,
                      color: activeRoom === r.id ? 'var(--text)' : 'var(--text-muted)',
                      transition: 'color 0.2s',
                      lineHeight: 1.3,
                    }}
                  >
                    {r.name}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                    {r.area}
                  </div>
                </div>
                {activeRoom === r.id && (
                  <div
                    style={{
                      marginLeft: 'auto',
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: 'var(--accent)',
                    }}
                  />
                )}
              </div>
            ))}

            <div
              style={{
                padding: '20px 16px',
                borderTop: '1px solid var(--border)',
                marginTop: 8,
              }}
            >
              <div
                style={{
                  fontSize: 9,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                  marginBottom: 12,
                }}
              >
                Features
              </div>
              {features.map((f) => (
                <div
                  key={f}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}
                >
                  <div style={{ width: 4, height: 4, background: 'var(--accent)' }} />
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            ref={viewRef}
            style={{
              position: 'relative',
              overflow: 'hidden',
              cursor: isDragging ? 'grabbing' : 'grab',
              userSelect: 'none',
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transition: 'background 0.6s',
                background: colors[0],
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '30%',
                  background: `linear-gradient(to top, ${colors[2]}, transparent)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '20%',
                  background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)',
                }}
              />

              <svg
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  opacity: 0.12,
                  transform: `translateX(${panX * 2}px)`,
                  transition: isDragging ? 'none' : 'transform 0.3s',
                }}
                viewBox="0 0 800 540"
              >
                <line x1="400" y1="200" x2="0" y2="0" stroke="white" strokeWidth="0.5" />
                <line x1="400" y1="200" x2="800" y2="0" stroke="white" strokeWidth="0.5" />
                <line x1="400" y1="200" x2="0" y2="540" stroke="white" strokeWidth="0.5" />
                <line x1="400" y1="200" x2="800" y2="540" stroke="white" strokeWidth="0.5" />
                <line x1="0" y1="0" x2="800" y2="0" stroke="white" strokeWidth="0.5" />
                <line x1="0" y1="540" x2="800" y2="540" stroke="white" strokeWidth="0.5" />
                <line x1="0" y1="0" x2="0" y2="540" stroke="white" strokeWidth="0.5" />
                <line x1="800" y1="0" x2="800" y2="540" stroke="white" strokeWidth="0.5" />
                <line x1="0" y1="200" x2="800" y2="200" stroke="white" strokeWidth="0.5" />
                <rect x="50" y="80" width="200" height="240" fill="none" stroke="white" strokeWidth="0.5" opacity="0.5" />
                <rect x="560" y="60" width="160" height="280" fill="none" stroke="white" strokeWidth="0.5" opacity="0.5" />
                <rect x="150" y="350" width="500" height="80" fill="none" stroke="white" strokeWidth="0.3" opacity="0.3" />
              </svg>

              <div
                style={{
                  position: 'absolute',
                  top: 24,
                  left: 24,
                  transform: `translateX(${panX}px)`,
                  transition: isDragging ? 'none' : 'transform 0.3s',
                }}
              >
                <div
                  style={{
                    fontSize: 9,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.4)',
                    marginBottom: 4,
                  }}
                >
                  Currently Viewing
                </div>
                <div
                  style={{
                    fontFamily: 'var(--ff-display)',
                    fontSize: 22,
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.9)',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {rooms.find((r) => r.id === activeRoom)?.name}
                </div>
              </div>

              <div
                style={{
                  position: 'absolute',
                  bottom: 80,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: 10,
                  color: 'rgba(255,255,255,0.3)',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  pointerEvents: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                ← Drag to pan →
              </div>

              {hotspots.map((hs, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: `${hs.x}%`,
                    top: `${hs.y}%`,
                    transform: `translate(-50%, -50%) translateX(${panX * 0.5}px)`,
                    transition: isDragging ? 'none' : 'transform 0.3s',
                    zIndex: 10,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveHotspot(activeHotspot === i ? null : i);
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      border: '2px solid var(--accent)',
                      background: 'rgba(123,134,232,0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        border: '2px solid var(--accent)',
                        position: 'absolute',
                        animation: 'hsPulse 2s ease-out infinite',
                        opacity: 0.6,
                      }}
                    />
                    <div
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                      }}
                    />
                  </div>
                  {activeHotspot === i && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        marginTop: 10,
                        background: 'var(--bg3)',
                        border: '1px solid var(--border)',
                        padding: '10px 16px',
                        whiteSpace: 'nowrap',
                        zIndex: 20,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: 'var(--text)',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {hs.label}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--accent)', marginTop: 2 }}>
                        Tap to learn more
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                padding: '20px 20px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                {['←', '↑', '↓', '→'].map((a) => (
                  <button
                    key={a}
                    style={{
                      width: 32,
                      height: 32,
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: 'white',
                      fontSize: 14,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <svg width="36" height="36" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                  <polygon points="18,4 21,18 18,22 15,18" fill="var(--accent)" opacity="0.9" />
                  <polygon points="18,32 21,18 18,14 15,18" fill="rgba(255,255,255,0.3)" />
                  <circle cx="18" cy="18" r="2" fill="white" opacity="0.6" />
                  <text
                    x="18"
                    y="12"
                    fill="rgba(255,255,255,0.5)"
                    fontSize="5"
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    N
                  </text>
                </svg>
                <span
                  style={{
                    fontSize: 9,
                    color: 'rgba(255,255,255,0.4)',
                    letterSpacing: '0.12em',
                  }}
                >
                  NORTH
                </span>
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                {['+', '−'].map((z) => (
                  <button
                    key={z}
                    style={{
                      width: 32,
                      height: 32,
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: 'white',
                      fontSize: 16,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              borderLeft: '1px solid var(--border)',
              padding: '16px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div
              style={{
                fontSize: 9,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                fontWeight: 600,
              }}
            >
              Floor Plan
            </div>
            <svg
              width="132"
              height="132"
              viewBox="0 0 100 100"
              style={{ border: '1px solid var(--border)' }}
            >
              <rect x="0" y="0" width="100" height="100" fill="var(--bg3)" />
              {fpRooms.map((r) => (
                <g
                  key={r.id}
                  onClick={() => {
                    setActiveRoom(r.id);
                    setActiveHotspot(null);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={r.x}
                    y={r.y}
                    width={r.w}
                    height={r.h}
                    fill={activeRoom === r.id ? 'rgba(123,134,232,0.25)' : 'transparent'}
                    stroke={activeRoom === r.id ? 'var(--accent)' : 'rgba(255,255,255,0.2)'}
                    strokeWidth={activeRoom === r.id ? 1.5 : 0.5}
                  />
                  <text
                    x={r.x + r.w / 2}
                    y={r.y + r.h / 2 + 2}
                    textAnchor="middle"
                    fill={activeRoom === r.id ? 'var(--accent)' : 'rgba(255,255,255,0.25)'}
                    fontSize="6"
                    fontFamily="monospace"
                  >
                    {r.label}
                  </text>
                </g>
              ))}
              {(() => {
                const r = fpRooms.find((x) => x.id === activeRoom);
                return r ? (
                  <circle cx={r.x + r.w / 2} cy={r.y + r.h / 2} r="2.5" fill="var(--accent)">
                    <animate attributeName="r" values="2;3.5;2" dur="2s" repeatCount="indefinite" />
                  </circle>
                ) : null;
              })()}
            </svg>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Click rooms on map or list to navigate the tour.
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div
                style={{
                  fontSize: 9,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: 10,
                }}
              >
                Hotspots
              </div>
              {hotspots.map((hs, i) => (
                <div
                  key={i}
                  style={{
                    fontSize: 10,
                    color: activeHotspot === i ? 'var(--accent)' : 'var(--text-muted)',
                    marginBottom: 6,
                    cursor: 'pointer',
                    paddingLeft: 10,
                    borderLeft:
                      activeHotspot === i
                        ? '2px solid var(--accent)'
                        : '2px solid transparent',
                    transition: 'all 0.2s',
                  }}
                  onClick={() => setActiveHotspot(activeHotspot === i ? null : i)}
                >
                  ● {hs.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--bg3)',
          }}
        >
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              ['5', 'Rooms'],
              ['12', 'Hotspots'],
              ['3,200', 'sqft'],
            ].map(([v, l]) => (
              <div key={l} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{v}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{l}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {['Share Tour', 'Embed', 'Download'].map((b) => (
              <button
                key={b}
                style={{
                  fontSize: 10,
                  letterSpacing: '0.1em',
                  padding: '7px 14px',
                  border: '1px solid var(--border)',
                  background: 'transparent',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--text)';
                  e.currentTarget.style.borderColor = 'var(--text-muted)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--text-muted)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className="feature-strip"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 0,
          marginTop: 0,
          borderLeft: '1px solid var(--border)',
          borderRight: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        {featureStrip.map((f, i) => (
          <div
            key={i}
            style={{
              padding: '28px 28px',
              borderRight: i < 3 ? '1px solid var(--border)' : 'none',
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--text)',
                letterSpacing: '0.06em',
                marginBottom: 10,
                textTransform: 'uppercase',
              }}
            >
              {f.n}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.d}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
