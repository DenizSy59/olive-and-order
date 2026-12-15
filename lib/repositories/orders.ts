import "server-only";
import { and, asc, desc, eq, isNull, sum } from "drizzle-orm";
import { getDb } from "../db/client";
import { orderLines, orders, returnLines, returnRequests } from "../db/schema";
import type { Executor } from "./db";

export async function findById(id: number, db: Executor = getDb()) {
  const [row] = await db.select().from(orders).where(eq(orders.id, id));
  return row;
}

/** Locks the order until the transaction ends, so two returns cannot take the same items. */
export async function lockById(id: number, tx: Executor) {
  const [row] = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
  return row;
}

export async function listByCustomer(customerId: number) {
  return getDb().select().from(orders).where(eq(orders.customerId, customerId)).orderBy(desc(orders.orderDate));
}

export async function linesByOrder(orderId: number, db: Executor = getDb()) {
  return db.select().from(orderLines).where(eq(orderLines.orderId, orderId)).orderBy(asc(orderLines.id));
}

/**
 * "Already returned" per order line, added up from return_lines (never stored).
 * Rejected requests do not count, also after they were closed: rejected_at stays set.
 */
export async function returnedQuantities(orderId: number, db: Executor = getDb()): Promise<Map<number, number>> {
  const rows = await db
    .select({ orderLineId: returnLines.orderLineId, total: sum(returnLines.quantity) })
    .from(returnLines)
    .innerJoin(returnRequests, eq(returnRequests.id, returnLines.returnId))
    .where(and(eq(returnLines.orderId, orderId), isNull(returnRequests.rejectedAt)))
    .groupBy(returnLines.orderLineId);
  return new Map(rows.map((r) => [r.orderLineId, Number(r.total)]));
}
