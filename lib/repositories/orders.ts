import "server-only";
import { and, asc, desc, eq, notExists, sql, sum } from "drizzle-orm";
import { getDb } from "../db/client";
import { orderLines, orders, returnLines, statusHistory } from "../db/schema";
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
 * A request that was rejected does not count, even after it has been closed,
 * so we look in the history and not only at the current status.
 */
export async function returnedQuantities(orderId: number, db: Executor = getDb()): Promise<Map<number, number>> {
  const rows = await db
    .select({ orderLineId: returnLines.orderLineId, total: sum(returnLines.quantity) })
    .from(returnLines)
    .where(
      and(
        eq(returnLines.orderId, orderId),
        notExists(
          db
            .select({ one: sql`1` })
            .from(statusHistory)
            .where(and(eq(statusHistory.returnId, returnLines.returnId), eq(statusHistory.toStatus, "Rejected"))),
        ),
      ),
    )
    .groupBy(returnLines.orderLineId);
  return new Map(rows.map((r) => [r.orderLineId, Number(r.total)]));
}
