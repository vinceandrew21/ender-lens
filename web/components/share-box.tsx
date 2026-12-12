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
    <div className="space-y-4 rounded-2xl border border-line bg-card p-5">
      <p className="font-display text-lg">Share this tour</p>
      <div className="flex gap-2">
        <input readOnly value={link} aria-label="Tour link" className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2 font-mono text-xs" />
        <button onClick={() => copy("link", link)} className="rounded-lg bg-ink px-3 py-2 text-sm font-medium text-paper">{copied === "link" ? "Copied" : "Copy"}</button>
      </div>
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Embed on a website</p>
          <button onClick={() => copy("embed", embed)} className="text-sm font-medium text-violet">{copied === "embed" ? "Copied" : "Copy code"}</button>
        </div>
        <textarea readOnly value={embed} rows={3} aria-label="Embed code" className="mt-1.5 w-full resize-none rounded-lg border border-line bg-paper p-2 font-mono text-[11px] text-muted" />
      </div>
      {qr && (
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code for this tour" className="size-24 rounded-md border border-line" />
          <div className="text-sm text-muted">
            <p>For flyers and signs.</p>
            <a href={qr} download="tour-qr.png" className="font-medium text-violet">Download QR</a>
          </div>
        </div>
      )}
    </div>
  );
}

const noop = () => () => {};
