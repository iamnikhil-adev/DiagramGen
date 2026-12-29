import { currentUserId } from "./auth/user";
import { db } from "./db";
import { readDiagramFields, type DiagramFields } from "./diagram-input";
import { isAllowedOrigin, readLimitedJson } from "./request-security";

export const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Runs a saved-diagram request for the signed-in person, or answers with the reason it can't. */
export async function asUser(req: Request, handle: (userId: string) => Promise<Response>): Promise<Response> {
  if (!isAllowedOrigin(req.headers, req.url)) return fail("Cross-site requests are not allowed.", 403);
  if (!db) return fail("Saving isn’t set up on this server.", 503);
  try {
    const userId = await currentUserId();
    if (!userId) return fail("Sign in to save diagrams.", 401);
    return await handle(userId);
  } catch (e) {
    console.error(`[diagramgen] saved diagrams: ${e instanceof Error ? e.message : e}`);
    return fail("Your diagrams can’t be reached right now. Try again in a minute.", 502);
  }
}

/** The request's diagram fields, or the response to send back when they are wrong. */
export async function readFields(req: Request): Promise<DiagramFields | Response> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail("Send JSON.", 415);
  try {
    const fields = readDiagramFields(await readLimitedJson(req, 450_000)); // 100,000 characters can take up to 4 bytes each
    return typeof fields === "string" ? fail(fields, 400) : fields;
  } catch (e) {
    return e instanceof RangeError ? fail("This diagram is too large to save.", 413) : fail("Invalid JSON.", 400);
  }
}
