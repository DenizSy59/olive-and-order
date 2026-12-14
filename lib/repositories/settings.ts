import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { settings } from "../db/schema";
import type { Executor } from "./db";

export async function get(key: string, db: Executor = getDb()) {
  const [row] = await db.select().from(settings).where(eq(settings.key, key));
  return row?.value;
}

export async function set(key: string, value: string) {
  await getDb().insert(settings).values({ key, value }).onConflictDoUpdate({ target: settings.key, set: { value } });
}
