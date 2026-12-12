import Link from "next/link";

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex items-baseline gap-1.5 ${light ? "text-white" : "text-ink"}`} aria-label="Ender Lens home">
      <span className="font-script text-3xl italic leading-none tracking-tight">EnDEr</span>
      <span className="font-mono text-xs tracking-[0.25em] opacity-70">[lens]</span>
    </Link>
  );
}

export const MESSENGER = "https://m.me/enderstudio2025";
export const FACEBOOK = "https://www.facebook.com/enderstudio2025";
export const PHONE = "0976 112 2326";
