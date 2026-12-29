import { randomBytes } from "node:crypto";
import { db } from "./db";
import { MAX_SAVED, type DiagramFields } from "./diagram-input";

export type SavedDiagram = { id: string; title: string; prompt: string; code: string; shareId: string | null };
export type DiagramSummary = { id: string; title: string; shareId: string | null; updatedAt: string };

const FULL = `id, title, prompt, code, share_id as "shareId"`;

// Every query on a saved diagram also matches the owner, so one account can never reach another's diagrams.

export async function listDiagrams(userId: string): Promise<DiagramSummary[]> {
  const { rows } = await db!.query(
    `select id, title, share_id as "shareId", updated_at as "updatedAt" from diagrams where user_id = $1 order by updated_at desc`,
    [userId],
  );
  return rows.map((r) => ({ ...r, updatedAt: r.updatedAt.toISOString() }));
}

export async function getDiagram(userId: string, id: string): Promise<SavedDiagram | null> {
  const { rows } = await db!.query(`select ${FULL} from diagrams where id = $1 and user_id = $2`, [id, userId]);
  return rows[0] ?? null;
}

/** Returns null when the account already holds the most diagrams allowed. */
export async function createDiagram(userId: string, d: { title: string; prompt: string; code: string }): Promise<SavedDiagram | null> {
  const { rows } = await db!.query(
    `insert into diagrams (user_id, title, prompt, code)
     select $1, $2, $3, $4 where (select count(*) from diagrams where user_id = $1) < ${MAX_SAVED}
     returning ${FULL}`,
    [userId, d.title, d.prompt, d.code],
  );
  return rows[0] ?? null;
}

export async function updateDiagram(userId: string, id: string, d: DiagramFields): Promise<SavedDiagram | null> {
  const { rows } = await db!.query(
    `update diagrams set
       title = coalesce($3, title),
       prompt = coalesce($4, prompt),
       code = coalesce($5, code),
       share_id = case when $6::boolean is null then share_id when $6 then coalesce(share_id, $7) end,
       updated_at = case when $3::text is null and $5::text is null then updated_at else now() end
     where id = $1 and user_id = $2
     returning ${FULL}`,
    [id, userId, d.title ?? null, d.prompt ?? null, d.code ?? null, d.shared ?? null, randomBytes(12).toString("base64url")],
  );
  return rows[0] ?? null;
}

export async function deleteDiagram(userId: string, id: string): Promise<boolean> {
  const { rowCount } = await db!.query("delete from diagrams where id = $1 and user_id = $2", [id, userId]);
  return rowCount === 1;
}

/** What anyone with the link may see: no owner and no internal id. */
export async function getSharedDiagram(shareId: string): Promise<{ title: string; code: string } | null> {
  if (!db || !/^[\w-]{16}$/.test(shareId)) return null;
  const { rows } = await db.query("select title, code from diagrams where share_id = $1", [shareId]);
  return rows[0] ?? null;
}
