"use client";

import { use, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowSquareOut, Star, Trash } from "@phosphor-icons/react";
import { FloorPlan } from "@/components/floor-plan";
import { ShareBox } from "@/components/share-box";
import { studio, upload, type Placement, type StudioProject, type StudioScene } from "@/lib/studio";

const LinkEditor = dynamic(() => import("@/components/link-editor").then((m) => m.LinkEditor), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-2xl bg-night" />,
});

const input = "w-full rounded-xl border border-line bg-card px-3.5 py-2.5 outline-none focus:border-violet";
const card = "rounded-2xl border border-line bg-card p-5 sm:p-6";

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [p, setP] = useState<StudioProject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);

  const reload = useCallback(() => studio<StudioProject>(`/projects/${id}`).then(setP, (e) => setError(e.message)), [id]);
  useEffect(() => void reload(), [reload]);

  // Matching the photos takes minutes on the server; check on it until it ends, also after a page reload.
  const [placement, setPlacement] = useState<Placement>({ status: "idle" });
  useEffect(() => void studio<Placement>(`/projects/${id}/place`).then(setPlacement, () => {}), [id]);
  useEffect(() => {
    if (placement.status !== "running") return;
    const timer = setInterval(async () => {
      const next = await studio<Placement>(`/projects/${id}/place`).catch(() => null);
      if (!next || next.status === "running") return;
      setPlacement(next);
      if (next.status === "done") reload();
    }, 4000);
    return () => clearInterval(timer);
  }, [placement.status, id, reload]);

  // Runs an API action with a busy label and error message, then refreshes the project.
  const run = async (label: string, fn: () => Promise<unknown>) => {
    setBusy(label);
    setError(null);
    try {
      await fn();
      await reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!p) return error ? <p role="alert" className="text-red-600">{error}</p> : <div className="h-64 animate-pulse rounded-2xl bg-line/60" />;

  const room = p.scenes.find((s) => s.id === roomId) ?? p.scenes[0];
  const placed = p.scenes.filter((s) => s.posX != null).length;
  const patch = (json: Partial<StudioProject>) => run("Saving", () => studio(`/projects/${id}`, { method: "PATCH", json }));
  const patchScene = (s: StudioScene, json: Partial<StudioScene>) => run("Saving", () => studio(`/scenes/${s.id}`, { method: "PATCH", json }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/studio" className="text-sm text-muted hover:text-ink">← Projects</Link>
          <h1 className="font-display text-3xl">{p.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {busy && <span role="status" className="font-mono text-xs text-muted">{busy}…</span>}
          {p.published && (
            <a href={`/p/${p.shareToken}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 text-sm font-medium">
              Client page <ArrowSquareOut size={14} />
            </a>
          )}
        </div>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Details */}
          <form
            key={p.updatedAt}
            className={`${card} grid gap-4 sm:grid-cols-2`}
            onSubmit={(e) => {
              e.preventDefault();
              const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
              patch(f);
            }}
          >
            <h2 className="font-display text-xl sm:col-span-2">Details</h2>
            <label className="space-y-1 text-sm font-medium sm:col-span-2">Title<input name="title" required defaultValue={p.title} className={input} /></label>
            <label className="space-y-1 text-sm font-medium">Client name<input name="clientName" defaultValue={p.clientName ?? ""} className={input} /></label>
            <label className="space-y-1 text-sm font-medium">Property type<input name="propertyType" defaultValue={p.propertyType ?? ""} placeholder="Condominium, House and lot…" className={input} /></label>
            <label className="space-y-1 text-sm font-medium">City<input name="city" defaultValue={p.city ?? ""} className={input} /></label>
            <label className="space-y-1 text-sm font-medium">
              Address <span className="font-normal text-muted">(studio only, never shown)</span>
              <input name="address" defaultValue={p.address ?? ""} className={input} />
            </label>
            <label className="space-y-1 text-sm font-medium sm:col-span-2">Description<textarea name="description" rows={3} defaultValue={p.description ?? ""} className={input} /></label>
            <button className="justify-self-start rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper">Save details</button>
          </form>

          {/* 360 rooms */}
          <section className={card}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-xl">360 rooms</h2>
                <p className="text-sm text-muted">Upload one 360 photo (2:1 panorama) per room.</p>
              </div>
              <form
                className="flex flex-wrap gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const f = new FormData(form);
                  const file = f.get("file") as File;
                  if (!file?.size) return setError("Choose a 360 photo first");
                  run("Uploading room", () => upload(`/projects/${id}/scenes`, file, { name: String(f.get("name") ?? "") })).then(() => form.reset());
                }}
              >
                <input name="name" placeholder="Room name" maxLength={80} aria-label="Room name" className="w-36 rounded-full border border-line px-3 py-1.5 text-sm" />
                <input name="file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="360 photo" className="max-w-52 text-sm file:mr-2 file:rounded-full file:border-0 file:bg-paper file:px-3 file:py-1.5" />
                <button disabled={!!busy} className="btn-primary rounded-full px-4 py-1.5 text-sm font-medium disabled:opacity-60">Add room</button>
              </form>
            </div>

            {p.scenes.length > 1 && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-paper p-4">
                <p role="status" className="max-w-md text-sm text-muted">
                  {placement.status === "running"
                    ? "Working out where each photo was taken. This takes a few minutes; you can leave this page."
                    : placement.status === "failed"
                      ? placement.error
                      : placed === 0
                        ? "Match the photos to place every arrow automatically. Arrows you added by hand stay as they are."
                        : placed === p.scenes.length
                          ? `All ${placed} photos placed.`
                          : `${placed} of ${p.scenes.length} photos placed. The ones marked "not placed" were too far from the others: take one in between, or add their arrows by hand.`}
                </p>
                <button
                  disabled={!!busy || placement.status === "running"}
                  onClick={() => run("Starting", async () => setPlacement(await studio<Placement>(`/projects/${id}/place`, { method: "POST" })))}
                  className="btn-primary rounded-full px-4 py-1.5 text-sm font-medium disabled:opacity-60"
                >
                  {placement.status === "running" ? "Placing…" : placed ? "Place again" : "Place arrows automatically"}
                </button>
              </div>
            )}
            {p.scenes.length > 0 && room && (
              <>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {p.scenes.map((s) => (
                    <li key={s.id}>
                      <button
                        onClick={() => setRoomId(s.id)}
                        aria-current={s.id === room.id}
                        className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-paper"
                      >
                        {s.isStart && <Star size={12} weight="fill" aria-label="Start room" />}
                        {s.name}
                        <span className="font-mono text-[10px] opacity-60">{s.hotspots.length}→</span>
                        {placed > 0 && s.posX == null && <span className="font-mono text-[10px]">not placed</span>}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <input
                    key={room.id + room.name}
                    defaultValue={room.name}
                    aria-label="Rename room"
                    maxLength={80}
                    onBlur={(e) => e.target.value.trim() && e.target.value !== room.name && patchScene(room, { name: e.target.value.trim() })}
                    className="w-44 rounded-full border border-line px-3 py-1.5 text-sm"
                  />
                  {!room.isStart && (
                    <button onClick={() => patchScene(room, { isStart: true })} className="rounded-full border border-line px-3 py-1.5 text-sm">Make start room</button>
                  )}
                  <button
                    onClick={() => confirm(`Delete "${room.name}" and its links?`) && run("Deleting room", () => studio(`/scenes/${room.id}`, { method: "DELETE" })).then(() => setRoomId(null))}
                    className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash size={14} /> Delete
                  </button>
                </div>
                <p className="mt-4 text-sm text-muted">Click on a door or hallway in the photo to add an arrow to another room. Click an arrow to remove it.</p>
                <div className="mt-2">
                  <LinkEditor
                    scene={room}
                    scenes={p.scenes}
                    onAdd={(targetSceneId, yaw, pitch) => run("Adding link", () => studio(`/scenes/${room.id}/hotspots`, { method: "POST", json: { targetSceneId, yaw, pitch } }))}
                    onRemove={(hid) => run("Removing link", () => studio(`/hotspots/${hid}`, { method: "DELETE" }))}
                  />
                </div>
              </>
            )}
          </section>

          {/* Floor plan */}
          <section className={card}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-xl">Floor plan</h2>
                <p className="text-sm text-muted">Upload a plan image, pick a room above, then click where it is on the plan.</p>
              </div>
              <FileButton label={p.floorplanUrl ? "Replace plan" : "Upload plan"} onFile={(f) => run("Uploading plan", () => upload(`/projects/${id}/floorplan`, f))} />
            </div>
            {p.floorplanUrl && room && (
              <FloorPlan
                url={p.floorplanUrl}
                scenes={p.scenes}
                current={room.id}
                onPick={setRoomId}
                onPlace={(x, y) => patchScene(room, { mapX: x, mapY: y })}
                className="mt-4 max-w-xl rounded-xl border border-line"
              />
            )}
          </section>

          {/* Photos */}
          <section className={card}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-xl">Photos</h2>
                <p className="text-sm text-muted">Edited stills for the gallery. Select several at once.</p>
              </div>
              <FileButton label="Add photos" multiple onFile={(f) => run("Uploading photos", () => upload(`/projects/${id}/photos`, f))} />
            </div>
            {p.photos.length > 0 && (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {p.photos.map((ph) => (
                  <li key={ph.id} className="group relative aspect-[3/2] overflow-hidden rounded-lg bg-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ph.url} alt={ph.caption ?? ""} className="h-full w-full object-cover" />
                    <button
                      aria-label="Delete photo"
                      onClick={() => run("Deleting photo", () => studio(`/photos/${ph.id}`, { method: "DELETE" }))}
                      className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1.5 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <Trash size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <section className={`${card} space-y-4`}>
            <h2 className="font-display text-xl">Visibility</h2>
            <Toggle checked={p.published} onChange={(v) => patch({ published: v })} label="Client link is live" hint="Off: the link shows nothing." />
            <Toggle checked={p.inPortfolio} onChange={(v) => patch({ inPortfolio: v })} label="Show in public portfolio" hint="Only with the client's permission." />
          </section>

          <section className={`${card} space-y-3`}>
            <h2 className="font-display text-xl">Cover</h2>
            {p.coverUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.coverUrl} alt="Cover" className="aspect-[3/2] w-full rounded-lg object-cover" />
            )}
            <FileButton label={p.coverUrl ? "Replace cover" : "Upload cover"} onFile={(f) => run("Uploading cover", () => upload(`/projects/${id}/cover`, f))} />
          </section>

          {p.published ? (
            <>
              <ShareBox path={`/p/${p.shareToken}`} embedPath={`/embed/${p.shareToken}`} />
              <button
                onClick={() => confirm("Make a new link? The old link and embeds stop working.") && run("Resetting link", () => studio(`/projects/${id}/rotate-link`, { method: "POST" }))}
                className="text-sm text-muted underline"
              >
                Reset client link
              </button>
            </>
          ) : (
            <p className="rounded-2xl border border-dashed border-line p-5 text-sm text-muted">Turn on &quot;Client link is live&quot; to get the share link, embed code and QR.</p>
          )}

          <button
            onClick={() => confirm(`Delete "${p.title}" with all photos and rooms? This can't be undone.`) && run("Deleting", () => studio(`/projects/${id}`, { method: "DELETE" })).then(() => router.replace("/studio"))}
            className="block text-sm text-red-600 hover:underline"
          >
            Delete project
          </button>
        </aside>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-5 accent-violet" />
    </label>
  );
}

function FileButton({ label, onFile, multiple = false }: { label: string; onFile: (files: File[]) => void; multiple?: boolean }) {
  return (
    <label className="inline-block cursor-pointer rounded-full border border-line bg-paper px-4 py-1.5 text-sm font-medium hover:border-ink/30">
      {label}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) onFile(files);
        }}
      />
    </label>
  );
}
