"use client";

import { useState, type FormEvent } from "react";
import { PenLine, Undo2 } from "lucide-react";
import { btn } from "./DiagramView";

type Props = { error: string; onChange: (change: string) => void; onUndo?: () => void };

/** Asks the model to change the diagram on screen, in the visitor's own words. */
export default function ChangeBox({ error, onChange, onUndo }: Props) {
  const [text, setText] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) onChange(text.trim());
  };
  return (
    <form onSubmit={submit} className="border-t border-ink/15 p-4">
      <label htmlFor="change" className="font-semibold">Change this diagram</label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="change"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder="Add a refund step after payment"
          className="min-w-0 flex-1 basis-64 rounded-lg border border-ink/30 bg-vellum/60 px-3 py-2 placeholder:text-pencil"
        />
        <button disabled={!text.trim()} className="press hard-sm inline-flex items-center gap-2 rounded-lg border border-ink bg-ink px-4 py-2 text-sm font-semibold text-vellum hover:bg-blue disabled:cursor-not-allowed disabled:opacity-50">
          <PenLine size={15} aria-hidden /> Apply change
        </button>
        {onUndo && <button type="button" className={btn} onClick={onUndo}><Undo2 size={15} aria-hidden /> Undo last change</button>}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-redline">{error}</p>}
    </form>
  );
}
