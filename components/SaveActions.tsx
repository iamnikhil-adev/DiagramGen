"use client";

import { useState } from "react";
import { Bookmark, Share2 } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { saveRequest } from "@/lib/save-client";
import { btn } from "./DiagramView";
import SharePanel from "./SharePanel";

export type Saved = { id: string; code: string; shareId: string | null };

/** Set while someone goes to sign in from here, so the page comes back to the diagram. */
export const RETURNING = "dg-returning";

type Props = { title: string; prompt: string; code: string; saved?: Saved; onSaved: (saved: Saved) => void };

export default function SaveActions({ title, prompt, code, saved, onSaved }: Props) {
  const { data } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const upToDate = saved?.code === code;

  const signIn = () => {
    try { sessionStorage.setItem(RETURNING, "1"); } catch { /* the diagram won't be scrolled to on return */ }
    location.assign("/login");
  };

  const save = async (): Promise<Saved> => {
    if (saved && upToDate) return saved;
    let d;
    try {
      d = saved ? await saveRequest("PATCH", saved.id, { code }) : null;
    } catch (e) {
      if ((e as { status?: number }).status !== 404) throw e; // 404: deleted, or saved by another account, so save it as new
    }
    d ??= await saveRequest("POST", null, { title, prompt: prompt.slice(0, 1500), code });
    const next = { id: d.id, code, shareId: d.shareId };
    onSaved(next);
    return next;
  };

  const run = async (work: () => Promise<void>) => {
    if (!data?.user) return signIn();
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (e) {
      if ((e as { status?: number }).status === 401) return signIn();
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const share = (shared: boolean) =>
    run(async () => {
      const current = shared ? await save() : saved!;
      const d = await saveRequest("PATCH", current.id, { shared });
      onSaved({ ...current, shareId: d.shareId });
      setOpen(shared);
    });

  return (
    <>
      <button disabled={busy || upToDate} className={`${btn} disabled:cursor-default disabled:opacity-60`} onClick={() => run(async () => { await save(); })}>
        <Bookmark size={15} aria-hidden /> {upToDate ? "Saved" : saved ? "Save changes" : "Save"}
      </button>
      <button disabled={busy} aria-expanded={open && !!saved?.shareId} className={btn} onClick={() => (open && saved?.shareId ? setOpen(false) : share(true))}>
        <Share2 size={15} aria-hidden /> Share
      </button>
      {error && <p role="alert" className="w-full text-sm text-redline">{error}</p>}
      {open && saved?.shareId && <SharePanel shareId={saved.shareId} busy={busy} onStop={() => share(false)} />}
    </>
  );
}
