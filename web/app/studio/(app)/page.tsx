"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { studio, type StudioProject } from "@/lib/studio";

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<StudioProject[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    studio<StudioProject[]>("/projects").then(setProjects, (e) => setError(e.message));
  }, []);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = String(new FormData(e.currentTarget).get("title"));
    try {
      const p = await studio<StudioProject>("/projects", { method: "POST", json: { title } });
      router.push(`/studio/projects/${p.id}`);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl">Projects</h1>
          <p className="text-muted">One project per property shoot.</p>
        </div>
        <form onSubmit={create} className="flex gap-2">
          <input name="title" required maxLength={160} placeholder="New project, e.g. Santos residence" aria-label="New project title" className="w-full rounded-full border border-line bg-card px-4 py-2 sm:w-72" />
          <button className="btn-primary shrink-0 rounded-full px-5 py-2 font-medium">Create</button>
        </form>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
      {projects === null ? (
        <div className="mt-8 h-40 animate-pulse rounded-2xl bg-line/60" />
      ) : projects.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">No projects yet. Create one for your next shoot.</p>
      ) : (
        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
          {projects.map((p) => (
            <li key={p.id}>
              <Link href={`/studio/projects/${p.id}`} className="flex items-center gap-4 p-4 hover:bg-paper">
                <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.coverUrl && <img src={p.coverUrl} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.title}</p>
                  <p className="truncate text-sm text-muted">{[p.clientName, p.city].filter(Boolean).join(" · ") || "No client details yet"}</p>
                </div>
                <div className="hidden text-right font-mono text-xs text-muted sm:block">
                  <p>{p._count?.scenes ?? 0} rooms · {p._count?.photos ?? 0} photos</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.published ? "bg-emerald-100 text-emerald-800" : "bg-line text-muted"}`}>
                  {p.published ? "Live" : "Draft"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
