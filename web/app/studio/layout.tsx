import type { Metadata } from "next";

// Studio is for the owners only: no public link to it, and keep it out of search results.
export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
