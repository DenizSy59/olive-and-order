import "server-only";
import { getDb } from "../db/client";
import type { Role } from "../domain/types";
import type { Executor } from "./db";

export async function create(row: { tokenHash: string; expiresAt: Date; userId?: number; orderId?: number }) {
  await getDb().session.create({ data: row });
}

export async function findActive(tokenHash: string) {
  const row = await getDb().session.findFirst({
    // a session of an account that was turned off is worth nothing
    where: { tokenHash, expiresAt: { gt: new Date() }, OR: [{ userId: null }, { user: { active: true } }] },
    include: { user: true, order: { select: { customerId: true } } },
  });
  if (!row) return undefined;
  return {
    orderId: row.orderId,
    orderCustomerId: row.order?.customerId ?? null,
    userId: row.user?.id ?? null,
    name: row.user?.name ?? null,
    email: row.user?.email ?? null,
    role: (row.user?.role ?? null) as Role | null,
  };
}

export async function remove(tokenHash: string) {
  // deleteMany does not fail when the session is already gone
  await getDb().session.deleteMany({ where: { tokenHash } });
}

export async function removeForUser(userId: number, tx: Executor) {
  await tx.session.deleteMany({ where: { userId } });
}
