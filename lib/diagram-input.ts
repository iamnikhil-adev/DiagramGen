export const MAX_SAVED_CODE = 100_000; // room for the largest showcase drawing
export const MAX_SAVED = 200; // diagrams per account

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const isId = (id: string) => UUID.test(id);

export type DiagramFields = { title?: string; prompt?: string; code?: string; shared?: boolean };

/** Checks the fields a browser sends for a saved diagram. Returns a message to show when something is wrong. */
export function readDiagramFields(body: unknown): DiagramFields | string {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "Send a diagram.";
  const { title, prompt, code, shared } = body as Record<string, unknown>;
  const fields: DiagramFields = {};
  if (title !== undefined) {
    if (typeof title !== "string" || !title.trim() || title.length > 120) return "Give the diagram a name of 1 to 120 characters.";
    fields.title = title.trim();
  }
  if (prompt !== undefined) {
    if (typeof prompt !== "string" || prompt.length > 1500) return "The description is too long to save.";
    fields.prompt = prompt;
  }
  if (code !== undefined) {
    if (typeof code !== "string" || !code.trim()) return "There is no diagram to save.";
    if (code.length > MAX_SAVED_CODE) return "This diagram is too large to save.";
    fields.code = code;
  }
  if (shared !== undefined) {
    if (typeof shared !== "boolean") return "Choose whether the diagram is shared.";
    fields.shared = shared;
  }
  return fields;
}
