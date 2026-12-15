import "server-only";
import { and, asc, count, desc, eq, gte, lt } from "drizzle-orm";
import { getDb } from "../db/client";
import { orderLines, orders, returnLines, returnRequests, specialDecisions, users } from "../db/schema";
import type { Inspection, ReturnStatus } from "../domain/types";
import type { Executor } from "./db";

export async function create(
  request: typeof returnRequests.$inferInsert,
  lines: { orderLineId: number; quantity: number }[],
  tx: Executor,
) {
  const [row] = await tx.insert(returnRequests).values(request).returning();
  if (!row) throw new Error("Insert returned no row");
  await tx.insert(returnLines).values(lines.map((l) => ({ ...l, returnId: row.id, orderId: row.orderId })));
  return row;
}

export async function findById(id: number, db: Executor = getDb()) {
  const [row] = await db
    .select({
      request: returnRequests,
      customerId: orders.customerId,
      orderDate: orders.orderDate,
      customerName: users.name,
    })
    .from(returnRequests)
    .innerJoin(orders, eq(orders.id, returnRequests.orderId))
    .innerJoin(users, eq(users.id, orders.customerId))
    .where(eq(returnRequests.id, id));
  return row;
}

export async function lockById(id: number, tx: Executor) {
  const [row] = await tx.select().from(returnRequests).where(eq(returnRequests.id, id)).for("update");
  return row;
}

export async function setStatus(id: number, status: ReturnStatus, tx: Executor) {
  // undefined leaves rejected_at as it was
  const rejectedAt = status === "Rejected" ? new Date() : undefined;
  await tx.update(returnRequests).set({ status, rejectedAt }).where(eq(returnRequests.id, id));
}

export async function lines(returnId: number, db: Executor = getDb()) {
  return db
    .select({
      id: returnLines.id,
      product: orderLines.product,
      quantity: returnLines.quantity,
      inspection: returnLines.inspection,
    })
    .from(returnLines)
    .innerJoin(orderLines, eq(orderLines.id, returnLines.orderLineId))
    .where(eq(returnLines.returnId, returnId))
    .orderBy(asc(returnLines.id));
}

export async function setInspection(returnLineId: number, inspection: Inspection, tx: Executor) {
  await tx.update(returnLines).set({ inspection }).where(eq(returnLines.id, returnLineId));
}

export async function listForOrder(orderId: number) {
  return getDb()
    .select()
    .from(returnRequests)
    .where(eq(returnRequests.orderId, orderId))
    .orderBy(desc(returnRequests.id));
}

/** One page of the staff queue, newest first, plus the total for the pager. */
export async function listQueue({ page, pageSize, status }: { page: number; pageSize: number; status?: ReturnStatus }) {
  const filter = status ? eq(returnRequests.status, status) : undefined;
  const [items, [total]] = await Promise.all([
    getDb()
      .select({
        id: returnRequests.id,
        orderId: returnRequests.orderId,
        status: returnRequests.status,
        isSpecialCase: returnRequests.isSpecialCase,
        outcome: returnRequests.outcome,
        createdAt: returnRequests.createdAt,
        customerName: users.name,
      })
      .from(returnRequests)
      .innerJoin(orders, eq(orders.id, returnRequests.orderId))
      .innerJoin(users, eq(users.id, orders.customerId))
      .where(filter)
      .orderBy(desc(returnRequests.createdAt), desc(returnRequests.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    getDb().select({ value: count() }).from(returnRequests).where(filter),
  ]);
  return { items, total: total?.value ?? 0 };
}

/** Has support or the administrator approved a special case for this order? (rule R3) */
export async function hasApprovedSpecial(orderId: number, db: Executor = getDb()) {
  const [row] = await db
    .select({ id: specialDecisions.id })
    .from(specialDecisions)
    .innerJoin(returnRequests, eq(returnRequests.id, specialDecisions.returnId))
    .where(and(eq(returnRequests.orderId, orderId), eq(specialDecisions.decision, "approved")))
    .limit(1);
  return row !== undefined;
}

export async function reasonCounts(from: Date, to: Date) {
  return getDb()
    .select({ category: returnRequests.reasonCategory, total: count() })
    .from(returnRequests)
    .where(and(gte(returnRequests.createdAt, from), lt(returnRequests.createdAt, to)))
    .groupBy(returnRequests.reasonCategory)
    .orderBy(desc(count()), asc(returnRequests.reasonCategory));
}
