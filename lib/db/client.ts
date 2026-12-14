import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// Kept on globalThis so hot reloading in development does not open a new pool each time.
const globalForDb = globalThis as unknown as { pool?: Pool; db?: NodePgDatabase };

export function getDb(): NodePgDatabase {
  if (!globalForDb.db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env");
    globalForDb.pool = new Pool({ connectionString: url });
    globalForDb.db = drizzle(globalForDb.pool);
  }
  return globalForDb.db;
}

export async function closeDb() {
  await globalForDb.pool?.end();
  globalForDb.pool = undefined;
  globalForDb.db = undefined;
}
