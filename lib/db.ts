import { Pool } from "pg";

const url = process.env.DATABASE_URL;

// null when no database is set up: diagrams can't be saved then, and usage limits fall back to each server's memory.
export const db = url
  ? new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 5_000 })
  : null;

// The database closes idle connections when it goes to sleep; without a listener that would crash the server.
db?.on("error", (e) => console.error(`[diagramgen] idle database connection closed: ${e.message}`));
