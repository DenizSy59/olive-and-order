import "server-only";
import { and, eq, gt } from "drizzle-orm";
import { getDb } from "../db/client";
import { orders, sessions, users } from "../db/schema";

export async function create(row: typeof sessions.$inferInsert) {
  await getDb().insert(sessions).values(row);
}

export async function findActive(tokenHash: string) {
  const [row] = await getDb()
    .select({
      orderId: sessions.orderId,
      orderCustomerId: orders.customerId,
      userId: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(sessions)
    .leftJoin(users, eq(users.id, sessions.userId))
    .leftJoin(orders, eq(orders.id, sessions.orderId))
    .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date())));
  return row;
}

export async function remove(tokenHash: string) {
  await getDb().delete(sessions).where(eq(sessions.tokenHash, tokenHash));
}
