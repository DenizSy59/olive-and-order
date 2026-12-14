import "server-only";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { getDb } from "../db/client";

export type Executor = Pick<NodePgDatabase, "select" | "insert" | "update" | "delete">;

/** Runs several repository calls as one transaction: all of them save, or none. */
export function inTransaction<T>(work: (tx: Executor) => Promise<T>): Promise<T> {
  return getDb().transaction(work);
}
