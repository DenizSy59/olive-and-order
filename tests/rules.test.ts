import { describe, expect, it } from "vitest";
import { addDays, isInsideWindow, todayIso, windowMessage } from "@/lib/domain/eligibility";
import { checkTransition, nextStatuses } from "@/lib/domain/status";
import { CreateReturnSchema, WindowSchema } from "@/lib/schemas";

describe("status path (R4)", () => {
  it("refuses Requested → Received", () => {
    expect(checkTransition("Requested", "Received", "warehouse", false)).toMatchObject({ ok: false, status: 409 });
  });

  it("refuses Approved → Inspected (not received yet)", () => {
    expect(checkTransition("Approved", "Inspected", "warehouse", false)).toMatchObject({ ok: false, status: 409 });
  });

  it("refuses the right change by the wrong role", () => {
    expect(checkTransition("Requested", "Approved", "warehouse", false)).toMatchObject({ ok: false, status: 403 });
  });

  it("only escalates special cases, and only the admin decides them", () => {
    expect(checkTransition("Requested", "Escalated", "support", false)).toMatchObject({ ok: false, status: 409 });
    expect(checkTransition("Requested", "Escalated", "support", true)).toEqual({ ok: true });
    expect(nextStatuses("Escalated", "support", true)).toEqual([]);
    expect(nextStatuses("Escalated", "admin", true)).toEqual(["Approved", "Rejected"]);
  });

  it("treats Closed as the last status", () => {
    for (const role of ["support", "warehouse", "admin"] as const) {
      expect(nextStatuses("Closed", role, true)).toEqual([]);
    }
  });
});

describe("return window (R3)", () => {
  it("includes the last day and refuses the day after", () => {
    expect(isInsideWindow("2026-09-18", 30, "2026-10-18")).toBe(true);
    expect(isInsideWindow("2026-09-18", 30, "2026-10-19")).toBe(false);
  });

  it("counts days across month and year ends", () => {
    expect(addDays("2026-12-20", 30)).toBe("2027-01-19");
  });

  it("uses the shop's date, not UTC", () => {
    expect(todayIso(new Date("2026-12-14T23:30:00Z"), "Europe/Nicosia")).toBe("2026-12-15");
  });

  it("says when the order was placed", () => {
    expect(windowMessage("2026-09-18", 30)).toBe("This order was placed on 18 Sep 2026. The return window is 30 days.");
  });
});

describe("input checks", () => {
  const valid = {
    orderId: "1901",
    outcome: "refund",
    reasonCategory: "damaged",
    reason: "Cracked on arrival",
    lines: [{ orderLineId: 3, quantity: 1 }],
  };

  it("drops lines with quantity 0 and needs at least one item", () => {
    expect(CreateReturnSchema.safeParse({ ...valid, lines: [{ orderLineId: 3, quantity: 0 }] }).success).toBe(false);
  });

  it("ignores extra values such as eligible: true", () => {
    const parsed = CreateReturnSchema.parse({ ...valid, eligible: true });
    expect(parsed).not.toHaveProperty("eligible");
  });

  it("needs an explanation for a special review", () => {
    expect(CreateReturnSchema.safeParse({ ...valid, special: true }).success).toBe(false);
  });

  it("does not turn an empty window box into 0 days", () => {
    expect(WindowSchema.safeParse({ days: "" }).success).toBe(false);
  });
});
