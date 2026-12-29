// Accounts, managed by the administrator: add someone, change a staff role, set a new password, turn an account off.
import "server-only";
import { AppError } from "../errors";
import type { Person, User, Viewer } from "../domain/types";
import { type Executor, inTransaction } from "../repositories/db";
import * as sessionsRepo from "../repositories/sessions";
import * as usersRepo from "../repositories/users";
import { ActiveSchema, IdSchema, NewPersonSchema, parseInput, PasswordSchema, StaffRoleSchema } from "../schemas";
import { requireRole } from "./access";
import { clearAttempts } from "./attempts";
import { hashPassword } from "./auth";

export async function listPeople(viewer: Viewer | null) {
  requireRole(viewer, "admin");
  return usersRepo.list();
}

export async function addPerson(viewer: Viewer | null, input: unknown) {
  requireRole(viewer, "admin");
  const { name, email, role, password } = parseInput(NewPersonSchema, input);
  if (await usersRepo.findByEmail(email)) {
    const message = "Someone already uses that email.";
    throw new AppError(409, message, { email: [message] });
  }
  await usersRepo.create({ name, email, role, passwordHash: await hashPassword(password) });
  return { name };
}

export async function changeRole(viewer: Viewer | null, rawId: unknown, input: unknown) {
  const admin = requireRole(viewer, "admin");
  const id = parsePersonId(rawId);
  const { role } = parseInput(StaffRoleSchema, input);
  await changeSomeoneElse(admin, id, async (person, tx) => {
    // otherwise someone could become staff and decide on their own returns
    if (person.role === "customer") throw new AppError(409, "A customer account cannot become a staff account.");
    await usersRepo.setRole(id, role, tx);
  });
}

export async function setActive(viewer: Viewer | null, rawId: unknown, input: unknown) {
  const admin = requireRole(viewer, "admin");
  const id = parsePersonId(rawId);
  const { active } = parseInput(ActiveSchema, input);
  await changeSomeoneElse(admin, id, async (_person, tx) => {
    await usersRepo.setActive(id, active, tx);
    await sessionsRepo.removeForUser(id, tx); // whoever is logged in is logged out
  });
  return { active };
}

/** For someone who forgot theirs. The administrator tells them the new one. */
export async function setPassword(viewer: Viewer | null, rawId: unknown, input: unknown) {
  const admin = requireRole(viewer, "admin");
  const id = parsePersonId(rawId);
  const { password } = parseInput(PasswordSchema, input);
  const passwordHash = await hashPassword(password);
  await changeSomeoneElse(admin, id, async (person, tx) => {
    await usersRepo.setPasswordHash(id, passwordHash, tx);
    await sessionsRepo.removeForUser(id, tx);
    clearAttempts(`login:${person.email}`); // wrong guesses made before the reset no longer count
  });
}

/**
 * Nobody changes their own account. Both accounts are locked and the administrator is checked
 * again, so two administrators cannot remove each other at the same moment.
 */
async function changeSomeoneElse(admin: User, id: number, work: (person: Person, tx: Executor) => Promise<void>) {
  if (id === admin.id) throw new AppError(409, "You cannot change your own account.");
  await inTransaction(async (tx) => {
    const locked = await usersRepo.lockByIds([admin.id, id], tx);
    const me = locked.find((p) => p.id === admin.id);
    if (!me?.active || me.role !== "admin") throw new AppError(403, "You are not allowed to do this.");
    const person = locked.find((p) => p.id === id);
    if (!person) throw new AppError(404, "That person does not exist.");
    await work(person, tx);
  });
}

function parsePersonId(raw: unknown): number {
  const parsed = IdSchema.safeParse(raw);
  if (!parsed.success) throw new AppError(404, "That person does not exist.");
  return parsed.data;
}
