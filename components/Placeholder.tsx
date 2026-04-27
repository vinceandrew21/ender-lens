import type { CSSProperties } from 'react';

type PlaceholderProps = {
  label: string;
  tag?: string;
  src?: string;
  style?: CSSProperties;
  className?: string;
};

export default function Placeholder({ label, tag, src, style, className = '' }: PlaceholderProps) {
  return (
    <div className={`ph ${src ? 'ph-image' : ''} ${className}`} style={style}>
      {src && (
        <img
          src={src}
          alt={label}
          loading="lazy"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 0,
          }}
        />
      )}
      {tag && <span className="ph-tag" style={{ zIndex: 2 }}>{tag}</span>}
      <span className="ph-label" style={{ zIndex: 2, position: 'relative' }}>{label}</span>
    </div>
  );
}
