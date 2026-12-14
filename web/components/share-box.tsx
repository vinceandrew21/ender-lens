"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";

// Link, embed code and QR for one tour. `path` is the page path, e.g. /p/<token>.
export function ShareBox({ path, embedPath }: { path: string; embedPath: string }) {
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const link = `${origin}${path}`;
  const embed = `<iframe src="${origin}${embedPath}" width="100%" height="520" style="border:0;border-radius:12px" allow="fullscreen; xr-spatial-tracking" allowfullscreen loading="lazy"></iframe>`;

  useEffect(() => {
    if (origin) QRCode.toDataURL(link, { margin: 1, width: 240 }).then(setQr);
  }, [origin, link]);

  const copy = async (label: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-5 bg-[#fbf8f1] p-5 text-e-ink shadow-xl">
      <p className="caps text-4xl">Share this tour</p>
      <div className="flex">
        <input readOnly value={link} aria-label="Tour link" className="min-w-0 flex-1 border-2 border-r-0 border-e-ink/25 bg-paper px-3 py-2 font-mono text-xs" />
        <button onClick={() => copy("link", link)} className="caps bg-e-peri px-4 text-xl transition-colors hover:bg-e-lilac">{copied === "link" ? "Copied" : "Copy"}</button>
      </div>
      <div className="border-t border-dashed border-e-ink/30 pt-4">
        <div className="flex items-center justify-between">
          <p className={mono}>[ Embed on a website ]</p>
          <button onClick={() => copy("embed", embed)} className={`underline ${mono}`}>{copied === "embed" ? "Copied" : "Copy code"}</button>
        </div>
        <textarea readOnly value={embed} rows={3} aria-label="Embed code" className="mt-2 w-full resize-none border-2 border-e-ink/15 bg-paper p-2 font-mono text-[11px] text-muted" />
      </div>
      {qr && (
        <div className="flex items-center gap-4 border-t border-dashed border-e-ink/30 pt-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code for this tour" className="size-24 bg-white p-1 shadow" />
          <div className="space-y-2">
            <p className={mono}>[ For flyers and signs ]</p>
            <a href={qr} download="tour-qr.png" className={`underline ${mono}`}>Download QR</a>
          </div>
        </div>
      )}
    </div>
  );
}

const mono = "font-mono text-[11px] uppercase leading-[1.45] tracking-[0.14em]";
const noop = () => () => {};
