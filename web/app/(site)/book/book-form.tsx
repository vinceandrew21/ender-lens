"use client";

import { useState } from "react";

const SERVICES = ["Photos + 360 tour", "360 tour only", "Photos only", "Not sure yet"];
const field = "w-full rounded-xl border border-line bg-card px-4 py-3 outline-none transition focus:border-violet";

export function BookForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError(null);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/public/inquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error?.issues?.[0]?.message ?? "Please check the form and try again.");
      }
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-3xl border border-line bg-card p-10 text-center">
        <p className="font-display text-2xl">Thanks! We got your request.</p>
        <p className="mt-2 text-muted">We&apos;ll reach out soon to confirm the details.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-line bg-card/60 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">Your name<input name="name" required maxLength={120} className={field} autoComplete="name" /></label>
        <label className="space-y-1.5 text-sm font-medium">Phone or email<input name="contact" required minLength={5} maxLength={160} className={field} autoComplete="tel" /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium">
          What do you need?
          <select name="service" className={field} defaultValue={SERVICES[0]}>
            {SERVICES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-sm font-medium">Property city<input name="propertyCity" maxLength={120} className={field} placeholder="e.g. Antipolo" /></label>
      </div>
      <label className="block space-y-1.5 text-sm font-medium">Preferred date and time<input name="preferredDate" maxLength={60} className={field} placeholder="e.g. Sat morning, Dec 20" /></label>
      <label className="block space-y-1.5 text-sm font-medium">About the property<textarea name="message" rows={4} maxLength={2000} className={field} placeholder="Type, size, number of rooms, anything we should know" /></label>
      {/* Honeypot for bots; hidden from people and screen readers. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button disabled={state === "sending"} className="btn-primary w-full rounded-full px-6 py-3.5 font-medium disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Request a call"}
      </button>
    </form>
  );
}
