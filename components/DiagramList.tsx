"use client";

import { useState } from "react";
import type { DiagramSummary } from "@/lib/diagrams";
import { saveRequest } from "@/lib/save-client";
import { btn } from "./DiagramView";
import SharePanel from "./SharePanel";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function Row({ d, onChange, onGone }: { d: DiagramSummary; onChange: (d: DiagramSummary) => void; onGone: () => void }) {
  const [mode, setMode] = useState<"" | "rename" | "share" | "delete">("");
  const [name, setName] = useState(d.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const act = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await work(); } catch (e) {
      if ((e as { status?: number }).status === 401) return location.assign("/login");
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally { setBusy(false); }
  };
  const share = (shared: boolean) =>
    act(async () => {
      const saved = await saveRequest("PATCH", d.id, { shared });
      onChange({ ...d, shareId: saved.shareId });
      setMode(shared ? "share" : "");
    });

  return (
    <li className="flex flex-wrap items-center gap-2 border-b border-ink/15 p-4 last:border-0">
      {mode === "rename" ? (
        <form
          className="flex min-w-0 flex-1 basis-64 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            act(async () => { const saved = await saveRequest("PATCH", d.id, { title: name }); onChange({ ...d, title: saved.title }); setMode(""); });
          }}
        >
          <input autoFocus aria-label="Diagram name" value={name} maxLength={120} required onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 rounded-lg border border-ink/30 bg-vellum/60 px-3 py-2" />
          <button disabled={busy} className={btn}>Save name</button>
        </form>
      ) : (
        // a full page load, because the home page reads which diagram to open when it starts
        <a href={`/?open=${d.id}`} className="min-w-0 flex-1 basis-64 hover:text-blue">
          <span className="block truncate font-semibold">{d.title}</span>
          <span className="text-sm text-pencil">Updated {date(d.updatedAt)}{d.shareId && " · Shared"}</span>
        </a>
      )}
      {mode === "delete" ? (
        <>
          <span className="text-sm">Delete for good?</span>
          <button disabled={busy} className={`${btn} text-redline`} onClick={() => act(async () => { await saveRequest("DELETE", d.id); onGone(); })}>Delete</button>
          <button className={btn} onClick={() => setMode("")}>Keep</button>
        </>
      ) : (
        <>
          <button className={btn} onClick={() => { setName(d.title); setMode(mode === "rename" ? "" : "rename"); }}>{mode === "rename" ? "Cancel" : "Rename"}</button>
          <button disabled={busy} aria-expanded={mode === "share"} className={btn} onClick={() => (mode === "share" ? setMode("") : d.shareId ? setMode("share") : share(true))}>Share</button>
          <button className={btn} onClick={() => setMode("delete")}>Delete</button>
        </>
      )}
      {error && <p role="alert" className="w-full text-sm text-redline">{error}</p>}
      {mode === "share" && d.shareId && <SharePanel shareId={d.shareId} busy={busy} onStop={() => share(false)} />}
    </li>
  );
}

export default function DiagramList({ initial }: { initial: DiagramSummary[] }) {
  const [list, setList] = useState(initial);
  if (!list.length) return <p className="max-w-xl text-lg text-ink/75">Nothing saved yet. Draw a diagram, then press Save to keep it here.</p>;
  return (
    <ul className="hard rounded-2xl border border-ink bg-paper">
      {list.map((d) => (
        <Row
          key={d.id}
          d={d}
          onChange={(next) => setList((l) => l.map((x) => (x.id === d.id ? next : x)))}
          onGone={() => setList((l) => l.filter((x) => x.id !== d.id))}
        />
      ))}
    </ul>
  );
}
