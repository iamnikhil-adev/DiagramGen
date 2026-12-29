"use client";

import { useEffect, useState } from "react";
import { renderDiagram } from "@/lib/mermaid";
import DiagramView from "./DiagramView";

/** A shared diagram. Visitors can explore, export and try edits, but nothing they do changes the original. */
export default function SharedDiagram({ code }: { code: string }) {
  const [drawn, setDrawn] = useState<{ code: string; svg: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    renderDiagram(code).then((svg) => setDrawn({ code, svg }), () => setFailed(true));
  }, [code]);

  const redraw = async (next: string) => {
    try {
      setDrawn({ code: next, svg: await renderDiagram(next) });
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : "Invalid diagram code";
    }
  };

  return (
    <div className="hard min-h-[380px] overflow-hidden rounded-2xl border border-ink bg-paper">
      {failed && <p role="alert" className="p-6">This diagram couldn’t be drawn.</p>}
      {drawn && <DiagramView svg={drawn.svg} code={drawn.code} tables={[]} repairs={0} demo={false} caption="Shared diagram" caution onRedraw={redraw} />}
    </div>
  );
}
