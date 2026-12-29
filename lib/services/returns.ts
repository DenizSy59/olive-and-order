import "server-only";
import { AppError } from "../errors";
import { isInsideWindow, todayIso, windowMessage } from "../domain/eligibility";
import { checkTransition } from "../domain/status";
import { REASON_LABELS, type ReturnStatus, STATUSES, type Viewer } from "../domain/types";
import { type Executor, inTransaction } from "../repositories/db";
import * as ordersRepo from "../repositories/orders";
import * as records from "../repositories/records";
import * as returnsRepo from "../repositories/returns";
import { BulkReceiveSchema, ChangeStatusSchema, CreateReturnSchema, DateSchema, IdSchema, InspectionSchema, NoteSchema, PageSchema, parseInput, SearchSchema, ShipmentSchema } from "../schemas";
import { requireOrderOwner, requireRole, requireViewer } from "./access";
import { getWindowDays } from "./settings";

export const QUEUE_PAGE_SIZE = 5;
const STAFF = ["support", "warehouse", "admin"] as const;
// the warehouse only sees requests it will receive, is checking or has checked
const WAREHOUSE_STATUSES = ["Approved", "Received", "Inspected"] as const;

export async function createReturn(viewer: Viewer | null, raw: unknown) {
  requireViewer(viewer);
  const input = parseInput(CreateReturnSchema, raw);

  return inTransaction(async (tx) => {
    // Everything below is calculated from the database, never taken from the browser.
    const order = await ordersRepo.lockById(input.orderId, tx);
    if (!order) throw new AppError(404, "That order does not exist.");
    const customerId = requireOrderOwner(viewer, order);

    // One request at a time: a second one would only confuse the staff queue.
    const waiting = await returnsRepo.findWaiting(order.id, tx);
    if (waiting) {
      const next = waiting.status === "Requested" ? "Edit that request instead." : "Wait for the decision first.";
      throw new AppError(409, `Return ${waiting.id} of this order is still waiting. ${next}`);
    }
    await checkQuantities(order.id, input.lines, tx);

    if (!input.special) {
      const windowDays = await getWindowDays(tx);
      const allowed =
        isInsideWindow(order.orderDate, windowDays, todayIso()) || (await returnsRepo.hasApprovedSpecial(order.id, tx));
      if (!allowed) {
        throw new AppError(409, `${windowMessage(order.orderDate, windowDays)} You can ask for a special review instead.`);
      }
    }

    const request = await returnsRepo.create(
      {
        orderId: order.id,
        reason: input.reason,
        reasonCategory: input.reasonCategory,
        outcome: input.outcome,
        isSpecialCase: input.special,
        customerExplanation: input.special ? input.explanation : null,
      },
      input.lines,
      tx,
    );
    await records.addHistory({ returnId: request.id, fromStatus: null, toStatus: "Requested", changedBy: customerId }, tx);
    return { id: request.id };
  });
}

async function checkQuantities(
  orderId: number,
  lines: { orderLineId: number; quantity: number }[],
  tx: Executor,
  exceptReturnId?: number,
) {
  const orderLines = await ordersRepo.linesByOrder(orderId, tx);
  const returned = await ordersRepo.returnedQuantities(orderId, tx, exceptReturnId);
  const seen = new Set<number>();
  for (const line of lines) {
    const orderLine = orderLines.find((l) => l.id === line.orderLineId);
    if (!orderLine || seen.has(line.orderLineId)) {
      throw new AppError(400, "An item is not part of this order, or is listed twice.");
    }
    seen.add(line.orderLineId);
    const remaining = orderLine.quantity - (returned.get(orderLine.id) ?? 0);
    if (line.quantity > remaining) {
      const message =
        remaining > 0
          ? `You can return at most ${remaining} of "${orderLine.product}".`
          : `All of "${orderLine.product}" is already in a return request.`;
      throw new AppError(400, message, { lines: [message] });
    }
  }
}

/** The customer corrects a request that nobody has acted on yet. */
export async function updateReturn(viewer: Viewer | null, rawId: unknown, raw: Record<string, unknown>) {
  requireViewer(viewer);
  const id = parseReturnId(rawId);
  const found = await returnsRepo.findById(id);
  if (!found) throw new AppError(404, "That return request does not exist.");
  const { orderId, isSpecialCase } = found.request;
  const customerId = requireOrderOwner(viewer, { id: orderId, customerId: found.customerId });
  // the order and the special-review flag come from the database, not from the form
  const input = parseInput(CreateReturnSchema, { ...raw, orderId, special: isSpecialCase });

  await inTransaction(async (tx) => {
    await ordersRepo.lockById(orderId, tx);
    const request = await returnsRepo.lockById(id, tx); // staff cannot decide while this runs
    if (request?.status !== "Requested") throw new AppError(409, notEditable(request?.status));
    await checkQuantities(orderId, input.lines, tx, id);
    await returnsRepo.update(
      id,
      orderId,
      {
        reason: input.reason,
        reasonCategory: input.reasonCategory,
        outcome: input.outcome,
        customerExplanation: isSpecialCase ? input.explanation : null,
      },
      input.lines,
      tx,
    );
    // "Requested" again in the history records the edit
    await records.addHistory({ returnId: id, fromStatus: "Requested", toStatus: "Requested", changedBy: customerId }, tx);
  });
  return { id, orderId };
}

const notEditable = (status?: string) => `This request can no longer be edited. Its status is ${status}.`;

/** What the edit form starts with. */
export async function getEditView(viewer: Viewer | null, rawId: unknown) {
  requireViewer(viewer);
  const id = parseReturnId(rawId);
  const found = await returnsRepo.findById(id);
  if (!found) throw new AppError(404, "That return request does not exist.");
  const { request } = found;
  requireOrderOwner(viewer, { id: request.orderId, customerId: found.customerId });
  if (request.status !== "Requested") throw new AppError(409, notEditable(request.status));

  const [orderLines, returned, lines] = await Promise.all([
    ordersRepo.linesByOrder(request.orderId),
    ordersRepo.returnedQuantities(request.orderId, undefined, id),
    returnsRepo.lines(id),
  ]);
  return {
    id,
    orderId: request.orderId,
    isSpecialCase: request.isSpecialCase,
    fields: {
      outcome: request.outcome,
      reasonCategory: request.reasonCategory,
      reason: request.reason,
      explanation: request.customerExplanation ?? "",
      ...Object.fromEntries(lines.map((l) => [`qty-${l.orderLineId}`, String(l.quantity)])),
    } as Record<string, string>,
    lines: orderLines.map((l) => ({
      id: l.id,
      product: l.product,
      quantity: l.quantity,
      remaining: l.quantity - (returned.get(l.id) ?? 0),
    })),
  };
}

export async function changeStatus(viewer: Viewer | null, rawId: unknown, raw: unknown) {
  const user = requireRole(viewer, ...STAFF);
  const id = parseReturnId(rawId);
  const { to, reason, seen } = parseInput(ChangeStatusSchema, raw);

  await inTransaction(async (tx) => {
    // Undoing an approval makes the request wait again, so the order is locked first, as when creating one.
    const orderId = to === "Requested" ? (await returnsRepo.findById(id, tx))?.request.orderId : undefined;
    if (orderId !== undefined) await ordersRepo.lockById(orderId, tx);
    const request = await returnsRepo.lockById(id, tx);
    if (!request) throw new AppError(404, "That return request does not exist.");
    // Nobody may decide on an old page: the customer or a colleague may have changed it since.
    if (seen !== undefined && request.status === "Requested" && (await records.history(id, tx)).length !== seen) {
      throw new AppError(409, "The customer changed this request. Reload the page and check it again.");
    }
    const check = checkTransition(request.status, to, user.role, request.isSpecialCase);
    if (!check.ok) throw new AppError(check.status, check.message);
    if (to === "Inspected") throw new AppError(400, "Save an inspection result for each item instead.");
    if (to === "Requested") {
      // a special review also gives the order a permission, which this button does not take back
      if (request.isSpecialCase) throw new AppError(409, "A special review decision cannot be undone.");
      const waiting = await returnsRepo.findWaiting(request.orderId, tx);
      if (waiting) throw new AppError(409, `Decide return ${waiting.id} of this order first.`);
      if (!reason) {
        const message = "Write why the approval was a mistake.";
        throw new AppError(400, message, { reason: [message] });
      }
      await records.addNote({ returnId: id, authorId: user.id, text: `Approval undone: ${reason}` }, tx);
    }

    // Special cases: every decision and every escalation needs a written reason (FR-17, FR-18).
    const decision = to === "Approved" ? "approved" : to === "Rejected" ? "rejected" : to === "Escalated" ? "escalated" : null;
    if (request.isSpecialCase && decision) {
      if (!reason) {
        const message = decision === "escalated" ? "Write a note for the administrator." : "Write the reason for your decision.";
        throw new AppError(400, message, { reason: [message] });
      }
      await records.addDecision({ returnId: id, decision, reason, decidedBy: user.id }, tx);
    }

    await returnsRepo.setStatus(id, to, tx);
    await records.addHistory({ returnId: id, fromStatus: request.status, toStatus: to, changedBy: user.id }, tx);
  });
}

export async function inspect(viewer: Viewer | null, rawId: unknown, raw: unknown) {
  const user = requireRole(viewer, ...STAFF);
  const id = parseReturnId(rawId);
  const { results } = parseInput(InspectionSchema, raw);

  await inTransaction(async (tx) => {
    const request = await returnsRepo.lockById(id, tx);
    if (!request) throw new AppError(404, "That return request does not exist.");
    const check = checkTransition(request.status, "Inspected", user.role, request.isSpecialCase);
    if (!check.ok) throw new AppError(check.status, check.message);

    const lines = await returnsRepo.lines(id, tx);
    const byLine = new Map(results.map((r) => [r.returnLineId, r.result]));
    if (byLine.size !== lines.length || !lines.every((l) => byLine.has(l.id))) {
      throw new AppError(400, "Give one result for every item in this return.");
    }
    for (const line of lines) {
      const result = byLine.get(line.id);
      if (result) await returnsRepo.setInspection(line.id, result, tx);
    }
    await returnsRepo.setStatus(id, "Inspected", tx);
    await records.addHistory({ returnId: id, fromStatus: request.status, toStatus: "Inspected", changedBy: user.id }, tx);
  });
}

/**
 * Several returns that arrived in good condition. Each one is saved on its own,
 * all or nothing, so one that cannot be updated does not stop the others.
 */
export async function receiveAsOk(viewer: Viewer | null, raw: unknown) {
  const user = requireRole(viewer, "warehouse");
  const { ids } = parseInput(BulkReceiveSchema, raw);
  const done: number[] = [];
  const failed: { id: number; message: string }[] = [];

  for (const id of new Set(ids)) {
    try {
      await inTransaction(async (tx) => {
        const request = await returnsRepo.lockById(id, tx);
        if (!request) throw new AppError(404, "That return request does not exist.");
        let status = request.status;
        const moveTo = async (to: ReturnStatus) => {
          const check = checkTransition(status, to, user.role, request.isSpecialCase);
          if (!check.ok) throw new AppError(check.status, check.message);
          await returnsRepo.setStatus(id, to, tx);
          await records.addHistory({ returnId: id, fromStatus: status, toStatus: to, changedBy: user.id }, tx);
          status = to;
        };
        // one that was already marked received only needs its inspection
        if (status !== "Received") await moveTo("Received");
        for (const line of await returnsRepo.lines(id, tx)) await returnsRepo.setInspection(line.id, "resellable", tx);
        await moveTo("Inspected");
      });
      done.push(id);
    } catch (err) {
      if (!(err instanceof AppError)) throw err;
      failed.push({ id, message: err.message });
    }
  }
  return { done, failed };
}

/** The customer changed their mind. Possible only while nobody has decided. */
export async function deleteReturn(viewer: Viewer | null, rawId: unknown) {
  requireViewer(viewer);
  const id = parseReturnId(rawId);
  const found = await returnsRepo.findById(id);
  if (!found) throw new AppError(404, "That return request does not exist.");
  const { orderId } = found.request;
  requireOrderOwner(viewer, { id: orderId, customerId: found.customerId });

  await inTransaction(async (tx) => {
    await ordersRepo.lockById(orderId, tx);
    const request = await returnsRepo.lockById(id, tx); // staff cannot decide while this runs
    if (request?.status !== "Requested") {
      throw new AppError(409, `This request can no longer be deleted. Its status is ${request?.status}.`);
    }
    await returnsRepo.remove(id, tx);
  });
  return { orderId };
}

/** The customer says the parcel is on its way. The status changes when the warehouse receives it. */
export async function sendBack(viewer: Viewer | null, rawId: unknown, raw: unknown) {
  requireViewer(viewer);
  const id = parseReturnId(rawId);
  const found = await returnsRepo.findById(id);
  if (!found) throw new AppError(404, "That return request does not exist.");
  requireOrderOwner(viewer, { id: found.request.orderId, customerId: found.customerId });
  const shipment = parseInput(ShipmentSchema, raw);

  await inTransaction(async (tx) => {
    const request = await returnsRepo.lockById(id, tx);
    if (request?.status !== "Approved") throw new AppError(409, "Items can be sent only while the return is Approved.");
    await returnsRepo.setShipment(id, shipment, tx);
  });
}

export async function addNote(viewer: Viewer | null, rawId: unknown, raw: unknown) {
  const user = requireRole(viewer, "support");
  const id = parseReturnId(rawId);
  const { text } = parseInput(NoteSchema, raw);
  if (!(await returnsRepo.findById(id))) throw new AppError(404, "That return request does not exist.");
  await records.addNote({ returnId: id, authorId: user.id, text });
}

/**
 * What the customer may see. It is built field by field, so notes, staff names
 * and the escalation note cannot leak by accident (FR-15).
 */
export async function getCustomerView(viewer: Viewer | null, rawId: unknown) {
  requireViewer(viewer);
  const id = parseReturnId(rawId);
  const found = await returnsRepo.findById(id);
  if (!found) throw new AppError(404, "That return request does not exist.");
  const { request } = found;
  requireOrderOwner(viewer, { id: request.orderId, customerId: found.customerId });

  const [lines, history, decisions] = await Promise.all([
    returnsRepo.lines(id),
    records.history(id),
    records.decisions(id),
  ]);
  const final = decisions.findLast((d) => d.decision !== "escalated");
  return {
    id: request.id,
    orderId: request.orderId,
    status: request.status,
    outcome: request.outcome,
    reason: request.reason,
    reasonLabel: REASON_LABELS[request.reasonCategory],
    isSpecialCase: request.isSpecialCase,
    createdAt: request.createdAt,
    customerName: found.customerName,
    shipment: request.shippedAt
      ? { carrier: request.carrier ?? "", trackingNumber: request.trackingNumber ?? "", at: request.shippedAt }
      : null,
    lines: lines.map((l) => ({ id: l.id, product: l.product, quantity: l.quantity })),
    // status changes only: an edit is not a new step (staff still see it in their history)
    history: history.filter((h) => h.from !== h.to).map((h) => ({ id: h.id, status: h.to, at: h.changedAt })),
    decision: final ? { decision: final.decision, reason: final.reason, at: final.createdAt } : null,
  };
}

/** Everything, including notes. Staff only. */
export async function getStaffView(viewer: Viewer | null, rawId: unknown) {
  requireRole(viewer, ...STAFF);
  const id = parseReturnId(rawId);
  const found = await returnsRepo.findById(id);
  if (!found) throw new AppError(404, "That return request does not exist.");
  const [lines, history, decisions, notes] = await Promise.all([
    returnsRepo.lines(id),
    records.history(id),
    records.decisions(id),
    records.notesFor(id),
  ]);
  return {
    ...found.request,
    customerName: found.customerName,
    orderDate: found.orderDate,
    reasonLabel: REASON_LABELS[found.request.reasonCategory],
    lines,
    history,
    decisions,
    notes,
  };
}

export async function listQueue(viewer: Viewer | null, query: { page?: unknown; status?: unknown; q?: unknown; from?: unknown; to?: unknown }) {
  const { role } = requireRole(viewer, ...STAFF);
  const only = role === "warehouse" ? WAREHOUSE_STATUSES : undefined;
  const statuses: readonly ReturnStatus[] = only ?? STATUSES;
  // unknown text, or a status this role does not list, means "all"
  const status = statuses.find((s) => s === query.status);
  const page = PageSchema.parse(query.page ?? 1);
  const search = SearchSchema.parse(query.q ?? "");
  // support and the administrator can also narrow the list by the day a request was made
  const byDate = role !== "warehouse";
  let from = byDate ? DateSchema.parse(query.from) : undefined;
  let to = byDate ? DateSchema.parse(query.to) : undefined;
  if (from && to && from > to) [from, to] = [to, from]; // the two dates were filled in the wrong way round
  const { items, total } = await returnsRepo.listQueue({ page, pageSize: QUEUE_PAGE_SIZE, status, search, only, createdFrom: from ? localDay(from) : undefined, createdBefore: to ? localDay(to, 1) : undefined });
  return { items, total, page, status, statuses, search, byDate, from, to, pageCount: Math.max(1, Math.ceil(total / QUEUE_PAGE_SIZE)) };
}

export async function reasonReport(viewer: Viewer | null, now = new Date()) {
  requireRole(viewer, "support", "admin");
  const today = todayIso(now);
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  // cut the month at local midnight, not UTC midnight
  const counts = await returnsRepo.reasonCounts(localMidnight(year, month), localMidnight(year, month + 1));
  return {
    month: new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, month - 1)),
    rows: counts.map((c) => ({ category: c.category, label: REASON_LABELS[c.category], total: c.total })),
  };
}

/** The moment a YYYY-MM-DD day begins in the shop's time zone, or the day `later` days after it. */
function localDay(isoDate: string, later = 0): Date {
  const [year = 0, month = 1, day = 1] = isoDate.split("-").map(Number);
  return localMidnight(year, month, day + later);
}

/** The moment the 1st of a month begins in the shop's time zone. */
function localMidnight(year: number, month: number, day = 1): Date {
  const guess = new Date(Date.UTC(year, month - 1, day));
  const timeZone = process.env.APP_TIMEZONE ?? "Europe/Nicosia";
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" }).formatToParts(guess);
  const match = /GMT([+-])(\d{2}):(\d{2})/.exec(parts.find((p) => p.type === "timeZoneName")?.value ?? "");
  const offset = match ? (match[1] === "+" ? 1 : -1) * (Number(match[2]) * 60 + Number(match[3])) : 0;
  return new Date(guess.getTime() - offset * 60_000);
}

function parseReturnId(raw: unknown): number {
  const parsed = IdSchema.safeParse(raw);
  if (!parsed.success) throw new AppError(404, "That return request does not exist.");
  return parsed.data;
}
