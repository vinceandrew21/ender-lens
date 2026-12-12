import { Suspense } from "react";
import { StudioShell } from "@/components/studio-shell";

// The studio is client-rendered behind login; Suspense lets the static shell prerender.
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center text-muted">Loading…</div>}>
      <StudioShell>{children}</StudioShell>
    </Suspense>
  );
}
