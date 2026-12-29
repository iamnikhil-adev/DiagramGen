import type { SavedDiagram } from "./diagrams";

/** Calls the saved-diagrams API. Errors carry the HTTP status so callers can tell "signed out" from "gone". */
export async function saveRequest(method: "POST" | "PATCH" | "DELETE", id: string | null, body?: unknown): Promise<SavedDiagram> {
  const res = await fetch(id ? `/api/diagrams/${id}` : "/api/diagrams", {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data?.error ?? "Something went wrong. Try again."), { status: res.status });
  return data;
}
