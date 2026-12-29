// Accounts against the real test database: who may manage them, and what "turned off" means.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb } from "@/lib/db/client";
import type { Role, Viewer } from "@/lib/domain/types";
import { login, viewerFromToken } from "@/lib/services/auth";
import { addPerson, changeRole, listPeople, setActive, setPassword } from "@/lib/services/people";
import { seed } from "../scripts/db.mjs";
import { testUrl } from "./test-db";

const user = (id: number, role: Role): Viewer => ({ kind: "user", user: { id, role, name: role, email: `${role}@example.com` } });
const ayse = user(1, "customer");
const support = user(4, "support");
const admin = user(6, "admin");
const PASSWORD = "olive-demo-2026"; // seeded demo accounts, see db/seed.sql
const newcomer = { name: "Nil Kurt", email: "Nil@Example.com", role: "warehouse", password: "test-only-password" };

beforeEach(() => seed(testUrl));
afterAll(closeDb);

describe("managing accounts", () => {
  it("is only for the administrator", async () => {
    for (const viewer of [ayse, support]) {
      await expect(listPeople(viewer)).rejects.toMatchObject({ status: 403 });
      await expect(addPerson(viewer, newcomer)).rejects.toMatchObject({ status: 403 });
      await expect(changeRole(viewer, 5, { role: "admin" })).rejects.toMatchObject({ status: 403 });
      await expect(setActive(viewer, 5, { active: "false" })).rejects.toMatchObject({ status: 403 });
    }
    await expect(listPeople(null)).rejects.toMatchObject({ status: 401 });
  });

  it("adds a person who can then log in, and never lists password hashes", async () => {
    await addPerson(admin, newcomer);
    await expect(login({ email: "nil@example.com", password: newcomer.password })).resolves.toMatchObject({ role: "warehouse" });
    const people = await listPeople(admin);
    expect(people.at(-1)).toMatchObject({ name: "Nil Kurt", email: "nil@example.com", active: true });
    expect(JSON.stringify(people)).not.toContain("scrypt");
  });

  it("refuses a used email, a short password and a made-up role", async () => {
    await expect(addPerson(admin, { ...newcomer, email: "AYSE@example.com" })).rejects.toMatchObject({ status: 409 });
    await expect(addPerson(admin, { ...newcomer, password: "short" })).rejects.toMatchObject({ status: 400 });
    await expect(addPerson(admin, { ...newcomer, role: "owner" })).rejects.toMatchObject({ status: 400 });
  });

  it("changes staff roles only, and never your own account", async () => {
    await changeRole(admin, 5, { role: "support" });
    expect((await listPeople(admin)).find((p) => p.id === 5)?.role).toBe("support");
    await expect(changeRole(admin, 1, { role: "support" })).rejects.toMatchObject({ status: 409 }); // a customer
    await expect(changeRole(admin, 5, { role: "customer" })).rejects.toMatchObject({ status: 400 });
    await expect(changeRole(admin, 6, { role: "support" })).rejects.toMatchObject({ status: 409 });
    await expect(setActive(admin, 6, { active: "false" })).rejects.toMatchObject({ status: 409 });
    await expect(setActive(admin, 999, { active: "false" })).rejects.toMatchObject({ status: 404 });
  });

  it("logs out an account that is turned off and keeps it out until it is turned on", async () => {
    const { token } = await login({ email: "warehouse@example.com", password: PASSWORD });
    await setActive(admin, 5, { active: "false" });
    expect(await viewerFromToken(token)).toBeNull();
    await expect(login({ email: "warehouse@example.com", password: PASSWORD })).rejects.toMatchObject({ status: 401 });
    await setActive(admin, 5, { active: "true" });
    await expect(login({ email: "warehouse@example.com", password: PASSWORD })).resolves.toMatchObject({ role: "warehouse" });
  });

  it("lets only the administrator set a new password, which replaces the old one", async () => {
    const { token } = await login({ email: "warehouse@example.com", password: PASSWORD });
    await expect(setPassword(support, 5, { password: "another-test-password" })).rejects.toMatchObject({ status: 403 });
    await expect(setPassword(admin, 5, { password: "short" })).rejects.toMatchObject({ status: 400 });
    await setPassword(admin, 5, { password: "another-test-password" });
    expect(await viewerFromToken(token)).toBeNull();
    await expect(login({ email: "warehouse@example.com", password: PASSWORD })).rejects.toMatchObject({ status: 401 });
    await expect(login({ email: "warehouse@example.com", password: "another-test-password" })).resolves.toMatchObject({ role: "warehouse" });
  });

  it("keeps one administrator when two turn each other off at the same moment", async () => {
    await changeRole(admin, 4, { role: "admin" });
    const second = user(4, "admin");
    const results = await Promise.allSettled([setActive(admin, 4, { active: "false" }), setActive(second, 6, { active: "false" })]);
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect((await listPeople(admin)).filter((p) => p.role === "admin" && p.active)).toHaveLength(1);
  });
});
