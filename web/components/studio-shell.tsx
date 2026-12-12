"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Wordmark } from "@/components/brand";
import { authClient } from "@/lib/auth-client";

export function StudioShell({ children }: { children: React.ReactNode }) {
  // No client-side session gate: every studio API call returns 401 when signed out,
  // and lib/studio.ts sends the user to the login page.
  const router = useRouter();
  const path = usePathname();

  const tab = (href: string, label: string) => (
    <Link href={href} aria-current={path === href} className="rounded-full px-3 py-1.5 text-muted hover:text-ink aria-[current=true]:bg-ink aria-[current=true]:text-paper">{label}</Link>
  );

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="hidden font-mono text-xs text-muted sm:inline">studio</span>
          </div>
          <nav className="flex items-center gap-1 text-sm">
            {tab("/studio", "Projects")}
            {tab("/studio/inquiries", "Inquiries")}
            <button
              onClick={async () => {
                await authClient.signOut();
                router.replace("/studio/login");
              }}
              className="px-3 py-1.5 text-muted hover:text-ink"
            >
              Sign out
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </>
  );
}
