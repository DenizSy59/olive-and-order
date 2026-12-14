// Notes, status history and special-case decisions belonging to a return.
import "server-only";
import { asc, eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { notes, specialDecisions, statusHistory, users } from "../db/schema";
import type { Executor } from "./db";

export async function addHistory(row: typeof statusHistory.$inferInsert, tx: Executor) {
  await tx.insert(statusHistory).values(row);
}

export async function history(returnId: number) {
  return getDb()
    .select({
      id: statusHistory.id,
      from: statusHistory.fromStatus,
      to: statusHistory.toStatus,
      changedAt: statusHistory.changedAt,
      changedBy: users.name,
    })
    .from(statusHistory)
    .innerJoin(users, eq(users.id, statusHistory.changedBy))
    .where(eq(statusHistory.returnId, returnId))
    .orderBy(asc(statusHistory.id));
}

export async function addDecision(row: typeof specialDecisions.$inferInsert, tx: Executor) {
  await tx.insert(specialDecisions).values(row);
}

export async function decisions(returnId: number) {
  return getDb()
    .select({
      id: specialDecisions.id,
      decision: specialDecisions.decision,
      reason: specialDecisions.reason,
      createdAt: specialDecisions.createdAt,
      decidedBy: users.name,
    })
    .from(specialDecisions)
    .innerJoin(users, eq(users.id, specialDecisions.decidedBy))
    .where(eq(specialDecisions.returnId, returnId))
    .orderBy(asc(specialDecisions.id));
}

export async function addNote(row: typeof notes.$inferInsert) {
  await getDb().insert(notes).values(row);
}

export async function notesFor(returnId: number) {
  return getDb()
    .select({ id: notes.id, text: notes.text, createdAt: notes.createdAt, author: users.name })
    .from(notes)
    .innerJoin(users, eq(users.id, notes.authorId))
    .where(eq(notes.returnId, returnId))
    .orderBy(asc(notes.id));
}
