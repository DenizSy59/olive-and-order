// Runs against a real PostgreSQL test database: repositories, services and constraints together.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import pg from "pg";
import { closeDb } from "@/lib/db/client";
import type { Role, Viewer } from "@/lib/domain/types";
import { returnedQuantities } from "@/lib/repositories/orders";
import { listQueue } from "@/lib/repositories/returns";
import { openWithLookupCode } from "@/lib/services/auth";
import { getOrderForViewer } from "@/lib/services/orders";
import { addNote, changeStatus, createReturn, getCustomerView, inspect, getStaffView } from "@/lib/services/returns";
import { setWindowDays } from "@/lib/services/settings";
import { seed } from "../scripts/db.mjs";
import { testUrl } from "./test-db";

const user = (id: number, role: Role): Viewer => ({ kind: "user", user: { id, role, name: role, email: `${role}@example.com` } });
const ayse = user(1, "customer");
const mehmet = user(2, "customer");
const support = user(4, "support");
const warehouse = user(5, "warehouse");
const admin = user(6, "admin");

const bowls = (quantity: number, orderId = 1901, orderLineId = 3) => ({
  orderId,
  outcome: "refund",
  reasonCategory: "damaged",
  reason: "Cracked on arrival",
  lines: [{ orderLineId, quantity }],
});

beforeEach(() => seed(testUrl));
afterAll(closeDb);

describe("repositories", () => {
  it("pages the queue newest first", async () => {
    const first = await listQueue({ page: 1, pageSize: 5 });
    const second = await listQueue({ page: 2, pageSize: 5 });
    expect(first.total).toBe(9);
    expect(first.items).toHaveLength(5);
    expect(second.items).toHaveLength(4);
    expect(second.items.map((i) => i.id)).not.toContain(first.items[0]!.id);
  });

  it("adds up returned quantities and skips rejected requests, also after closing", async () => {
    const { id } = await createReturn(ayse, bowls(2));
    expect((await returnedQuantities(1901)).get(3)).toBe(2);
    await changeStatus(support, id, { to: "Rejected" });
    expect((await returnedQuantities(1901)).get(3)).toBeUndefined();
    await changeStatus(support, id, { to: "Closed" });
    expect((await returnedQuantities(1901)).get(3)).toBeUndefined();
  });
});

describe("creating a return", () => {
  it("refuses more than ordered minus already returned", async () => {
    await createReturn(ayse, bowls(1));
    await expect(createReturn(ayse, bowls(2))).rejects.toMatchObject({ status: 400 });
  });

  it("lets only one of two simultaneous requests take the last items", async () => {
    const results = await Promise.allSettled([createReturn(ayse, bowls(2)), createReturn(ayse, bowls(2))]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  });

  it("refuses a line from another order (R1)", async () => {
    await expect(createReturn(ayse, bowls(1, 1901, 8))).rejects.toMatchObject({ status: 400 });
  });

  it("refuses another customer's order", async () => {
    await expect(createReturn(mehmet, bowls(1))).rejects.toMatchObject({ status: 403 });
    await expect(getOrderForViewer(mehmet, 1901)).rejects.toMatchObject({ status: 403 });
  });

  it("refuses an order outside the window until the admin widens it", async () => {
    const late = bowls(1, 1842, 1);
    await expect(createReturn(ayse, late)).rejects.toMatchObject({ status: 409 });
    await setWindowDays(admin, { days: "45" });
    await expect(createReturn(ayse, late)).resolves.toHaveProperty("id");
  });

  it("checks the lookup code", async () => {
    await expect(openWithLookupCode({ orderId: "1901", lookupCode: "nope" })).rejects.toMatchObject({ status: 401 });
    await expect(openWithLookupCode({ orderId: "1901", lookupCode: "olive-1901" })).resolves.toHaveProperty("token");
  });
});

describe("processing a return", () => {
  it("walks the whole path and refuses Inspected before Received", async () => {
    const { id } = await createReturn(ayse, bowls(1));
    await changeStatus(support, id, { to: "Approved" });
    const [line] = (await getStaffView(warehouse, id)).lines;
    const results = [{ returnLineId: line!.id, result: "resellable" }];
    await expect(inspect(warehouse, id, { results })).rejects.toMatchObject({ status: 409 });
    await changeStatus(warehouse, id, { to: "Received" });
    await inspect(warehouse, id, { results });
    await changeStatus(support, id, { to: "Closed" });

    const view = await getCustomerView(ayse, id);
    expect(view.history.map((h) => h.status)).toEqual(["Requested", "Approved", "Received", "Inspected", "Closed"]);
  });

  it("never gives notes or the escalation note to the customer (FR-15)", async () => {
    const { id } = await createReturn(ayse, {
      ...bowls(1, 1842, 1),
      special: true,
      explanation: "The parcel arrived two weeks late.",
    });
    await addNote(support, id, { text: "SECRET-NOTE" });
    await expect(changeStatus(support, id, { to: "Escalated" })).rejects.toMatchObject({ status: 400 });
    await changeStatus(support, id, { to: "Escalated", reason: "SECRET-ESCALATION" });
    await expect(changeStatus(support, id, { to: "Approved", reason: "x" })).rejects.toMatchObject({ status: 403 });

    expect(JSON.stringify(await getCustomerView(ayse, id))).not.toContain("SECRET");
    await changeStatus(admin, id, { to: "Approved", reason: "Courier confirmed the delay." });

    const view = await getCustomerView(ayse, id);
    expect(view.decision).toMatchObject({ decision: "approved", reason: "Courier confirmed the delay." });
    expect(JSON.stringify(view)).not.toContain("SECRET");
    // the approval is a permission for this order, so a normal return is now accepted
    await expect(createReturn(ayse, bowls(1, 1842, 2))).resolves.toHaveProperty("id");
  });
});

describe("database constraints", () => {
  it("rejects a return line that mixes two orders even without the application", async () => {
    const client = new pg.Client({ connectionString: testUrl });
    await client.connect();
    await expect(
      client.query("INSERT INTO return_lines (return_id, order_id, order_line_id, quantity) VALUES (1, 1801, 3, 1)"),
    ).rejects.toMatchObject({ code: "23503" });
    await client.end();
  });
});
