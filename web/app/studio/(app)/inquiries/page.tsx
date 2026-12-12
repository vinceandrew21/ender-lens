"use client";

import { useEffect, useState } from "react";
import { studio, type Inquiry } from "@/lib/studio";

const STATUSES = ["new", "contacted", "booked", "closed"];

export default function InquiriesPage() {
  const [items, setItems] = useState<Inquiry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    studio<Inquiry[]>("/inquiries").then(setItems, (e) => setError(e.message));
  }, []);

  async function setStatus(id: string, status: string) {
    try {
      const updated = await studio<Inquiry>(`/inquiries/${id}`, { method: "PATCH", json: { status } });
      setItems((list) => list?.map((i) => (i.id === id ? updated : i)) ?? null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <>
      <h1 className="font-display text-3xl">Inquiries</h1>
      <p className="text-muted">Requests from the Book a call form.</p>
      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {items === null ? (
        <div className="mt-8 h-40 animate-pulse rounded-2xl bg-line/60" />
      ) : items.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">No inquiries yet.</p>
      ) : (
        <ul className="mt-8 space-y-3">
          {items.map((i) => (
            <li key={i.id} className="rounded-2xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{i.name}</p>
                  <p className="break-all text-sm text-muted">{i.contact}</p>
                </div>
                <select value={i.status} onChange={(e) => setStatus(i.id, e.target.value)} aria-label={`Status for ${i.name}`} className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm capitalize">
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
                {i.service && <div><dt className="inline text-muted">Service: </dt><dd className="inline">{i.service}</dd></div>}
                {i.propertyCity && <div><dt className="inline text-muted">City: </dt><dd className="inline">{i.propertyCity}</dd></div>}
                {i.preferredDate && <div><dt className="inline text-muted">When: </dt><dd className="inline">{i.preferredDate}</dd></div>}
              </dl>
              {i.message && <p className="mt-3 whitespace-pre-line break-words text-sm">{i.message}</p>}
              <p className="mt-3 font-mono text-xs text-muted">{new Date(i.createdAt).toLocaleString("en-PH")}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
