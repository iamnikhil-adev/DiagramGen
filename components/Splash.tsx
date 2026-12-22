"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// First-load intro: the logo is plotted onto the drafting sheet, then the sheet lifts away to reveal the page.
// layout.tsx's head script decides before first paint whether it plays (once per browser tab, never with reduced
// motion) by putting `intro` on <html>. Without that class the CSS keeps this hidden, so return visits never flash it.
// The animation itself is pure CSS so it starts with the HTML, before any JavaScript has loaded.

// Times within the .dg-splash exit animation in globals.css, counted from when the CSS started (not from when this
// script loaded, which would leave the page waiting under a sheet that had already lifted).
const SETTLED_MS = 1750; // the logo is drawn; only fades and slides remain, which heavy work doesn't freeze
const LIFT_MS = 2050;
const END_MS = 2600;
const LEAVE_MS = 350;

export const INTRO_SETTLED = "dg-intro-settled"; // time to start loading what's behind the sheet
export const INTRO_DONE = "dg-intro-done"; // the sheet is lifting: start the page's entrance

export default function Splash() {
  const [state, setState] = useState<"playing" | "leaving" | "gone">("playing");

  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reveal = () => {
      root.classList.add("intro-lifting");
      dispatchEvent(new Event(INTRO_DONE));
    };
    const finish = () => {
      root.classList.remove("intro", "intro-lifting");
      setState("gone");
    };
    if (!root.classList.contains("intro")) { setState("gone"); return; }

    const elapsed = Number(sheet.current?.getAnimations()[0]?.currentTime ?? 0);
    const at = (ms: number, run: () => void) => setTimeout(run, Math.max(0, ms - elapsed));
    const timers = [
      at(SETTLED_MS, () => dispatchEvent(new Event(INTRO_SETTLED))),
      at(LIFT_MS, reveal),
      at(END_MS, finish),
    ];
    let leaving = false;
    const skip = () => {
      if (leaving) return;
      leaving = true;
      timers.forEach(clearTimeout);
      setState("leaving");
      dispatchEvent(new Event(INTRO_SETTLED));
      reveal();
      timers.push(setTimeout(finish, LEAVE_MS));
    };
    const onKey = (e: KeyboardEvent) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) skip(); };
    const opts = { passive: true } as const;
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", skip, opts);
    addEventListener("wheel", skip, opts);
    addEventListener("touchmove", skip, opts);
    return () => {
      timers.forEach(clearTimeout);
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", skip);
      removeEventListener("wheel", skip);
      removeEventListener("touchmove", skip);
    };
  }, []);

  if (state === "gone") return null;

  return (
    <div
      ref={sheet}
      className={`dg-splash grid-paper fixed inset-0 z-[100] flex flex-col items-center justify-center bg-vellum text-ink ${state === "leaving" ? "is-leaving" : ""}`}
      aria-hidden
    >
      {/* registration marks in the sheet's corners */}
      {["left-6 top-6", "right-6 top-6 rotate-90", "bottom-6 right-6 rotate-180", "bottom-6 left-6 -rotate-90"].map((pos) => (
        <svg key={pos} className={`dg-splash-mark absolute h-6 w-6 ${pos}`} viewBox="0 0 24 24">
          <path d="M1 12V1h11" className="fill-none stroke-pencil" strokeWidth="1.5" />
        </svg>
      ))}

      <div className="relative">
        <svg viewBox="0 0 32 32" className="h-36 w-36 overflow-visible sm:h-44 sm:w-44">
          {/* construction lines, like a drafter's light pencil guides */}
          <path d="M-6 9H38M16 -6V38" className="dg-splash-guide fill-none stroke-pencil/40" strokeWidth="0.15" strokeDasharray="0.6 0.6" />
          {["M16 13 9 21", "M16 13 23 21"].map((d) => (
            <path key={d} d={d} pathLength={1} className="dg-splash-draw fill-none stroke-ink" strokeWidth="0.45" style={{ "--d": "0.6s" } as CSSProperties} />
          ))}
          <rect x="12" y="5" width="8" height="8" rx="2" pathLength={1} className="dg-splash-draw fill-blue stroke-ink" strokeWidth="0.45" style={{ "--d": "0.2s" } as CSSProperties} />
          <rect x="5" y="18" width="8" height="8" rx="2" pathLength={1} className="dg-splash-draw fill-paper stroke-ink" strokeWidth="0.45" style={{ "--d": "0.9s" } as CSSProperties} />
          <rect x="19" y="18" width="8" height="8" rx="2" pathLength={1} className="dg-splash-draw fill-paper stroke-ink" strokeWidth="0.45" style={{ "--d": "1s" } as CSSProperties} />
          {/* redline dimension under the drawing */}
          <g className="dg-splash-dim">
            <path d="M5 29.5H27M5 28.6v1.8M27 28.6v1.8" className="fill-none stroke-redline" strokeWidth="0.25" />
          </g>
        </svg>
        <span className="dg-splash-dim absolute -right-14 bottom-0 font-mono text-[10px] uppercase tracking-widest text-redline">fig. 01</span>
      </div>

      <p className="mt-8 overflow-hidden pb-1 font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
        <span className="dg-splash-word inline-block">DiagramGen</span>
      </p>
      <p className="dg-splash-tag mt-2 font-mono text-xs uppercase tracking-[0.2em] text-pencil">Describe it. Get the diagram.</p>

      <span className="dg-splash-tag absolute bottom-7 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-widest text-pencil/70">
        Tap or press any key to skip
      </span>
    </div>
  );
}
