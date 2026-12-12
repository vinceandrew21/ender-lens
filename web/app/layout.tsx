import type { Metadata } from "next";
import { Archivo, Geist_Mono, Instrument_Serif, Inter_Tight } from "next/font/google";
import { introScript } from "@/lib/theme";
import "./globals.css";

const inter = Inter_Tight({ subsets: ["latin"], variable: "--font-inter" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
// Heavy condensed caps for marketing headlines (close to the "PHOTOBOOTH" lettering on the Facebook page).
const caps = Archivo({ subsets: ["latin"], variable: "--font-caps", weight: "variable", axes: ["wdth"] });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Ender Lens · 360 virtual tours", template: "%s · Ender Lens" },
  description: "360 virtual tours, real estate photos and event photobooth by Ender Photobooth. Metro Manila, Bulacan and Rizal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-intro is set before hydration by introScript, hence suppressHydrationWarning.
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${serif.variable} ${mono.variable} ${caps.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
