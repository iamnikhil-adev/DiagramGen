"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { btn } from "./DiagramView";

type Props = { shareId: string; busy: boolean; onStop: () => void };

/** The public link to a saved diagram, with a way to turn it off. */
export default function SharePanel({ shareId, busy, onStop }: Props) {
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}/d/${shareId}`;
  return (
    <div className="mt-1 flex w-full flex-wrap items-center gap-2 rounded-lg bg-wash p-3 text-sm">
      <span className="basis-full">Anyone with this link can see the saved version, without an account.</span>
      <input readOnly value={url} aria-label="Share link" onFocus={(e) => e.target.select()} className="min-w-0 flex-1 basis-56 rounded-lg border border-ink/30 bg-paper px-3 py-2 font-mono text-xs" />
      <button type="button" className={btn} onClick={() => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); })}>
        <Copy size={15} aria-hidden /> {copied ? "Copied" : "Copy link"}
      </button>
      <button type="button" disabled={busy} className={btn} onClick={onStop}>Stop sharing</button>
    </div>
  );
}
