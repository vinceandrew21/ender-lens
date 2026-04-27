type LogoProps = {
  size?: number;
  strokeColor?: string;
};

export default function Logo({ size = 28, strokeColor = 'var(--text)' }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <rect x="1" y="1" width="26" height="26" stroke={strokeColor} strokeWidth="1.5" />
      <rect x="7" y="7" width="14" height="14" stroke="var(--accent)" strokeWidth="1.5" />
      <rect x="12" y="12" width="4" height="4" fill="var(--accent)" />
    </svg>
  );
}
