import { createHmac } from "node:crypto";
import { db } from "./db";

const memory = new Map<string, { count: number; resetsAt: number }>();

function countInMemory(key: string, seconds: number) {
  const now = Date.now();
  const old = memory.get(key);
  const entry = old && old.resetsAt > now ? old : { count: 0, resetsAt: now + seconds * 1000 };
  entry.count++;
  memory.set(key, entry);
  if (memory.size > 5000) memory.delete(memory.keys().next().value!); // drop the oldest, so a flood of fake IPs cannot reset everyone's count
  return entry.count;
}

/** Adds one to a counter shared by every server and returns the new count. It starts again from 1 after `seconds`. */
async function count(key: string, seconds: number): Promise<number> {
  if (!db) return countInMemory(key, seconds);
  try {
    const { rows } = await db.query<{ count: number }>(
      `insert into usage_counters as u (key, count, resets_at) values ($1, 1, now() + $2 * interval '1 second')
       on conflict (key) do update set
         count = case when u.resets_at <= now() then 1 else u.count + 1 end,
         resets_at = case when u.resets_at <= now() then excluded.resets_at else u.resets_at end
       returning count`,
      [key, seconds],
    );
    if (Math.random() < 0.01) await db.query("delete from usage_counters where resets_at < now()");
    return rows[0].count;
  } catch (e) {
    console.error(`[diagramgen] usage counter unavailable, counting in memory: ${e instanceof Error ? e.message : e}`);
    return countInMemory(key, seconds);
  }
}

/** True once an address has made more than 10 model requests in 10 minutes. Addresses are stored only as a keyed hash. */
export async function overAddressLimit(ip: string) {
  const id = createHmac("sha256", process.env.NEON_AUTH_COOKIE_SECRET ?? "diagramgen").update(ip).digest("base64url");
  return (await count(`ip:${id}`, 600)) > 10;
}

/** Site-wide guard, so one busy day cannot burn the whole free quota. */
export async function overDailyCap() {
  const day = new Date().toISOString().slice(0, 10);
  return (await count(`day:${day}`, 2 * 86_400)) > Number(process.env.DAILY_LIMIT ?? 400);
}
