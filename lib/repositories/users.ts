import "server-only";
import { getDb } from "../db/client";
import type { Person, Role } from "../domain/types";
import type { Executor } from "./db";

export async function findByEmail(email: string) {
  const row = await getDb().user.findUnique({ where: { email } });
  // the database only allows these roles (CHECK constraint)
  return row ? { ...row, role: row.role as Role } : undefined;
}

// the password hash is left out on purpose
const PERSON = { id: true, name: true, email: true, role: true, active: true } as const;
const toPerson = (row: Omit<Person, "role"> & { role: string }): Person => ({ ...row, role: row.role as Role });

export async function list() {
  const rows = await getDb().user.findMany({ select: PERSON, orderBy: { id: "asc" } });
  return rows.map(toPerson);
}

export async function create(row: { name: string; email: string; role: Role; passwordHash: string }) {
  await getDb().user.create({ data: row });
}

/** Locks these accounts, always lowest id first, so two changes cannot block each other for ever. */
export async function lockByIds(ids: number[], tx: Executor) {
  for (const id of [...ids].sort((a, b) => a - b)) {
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${id} FOR UPDATE`;
  }
  const rows = await tx.user.findMany({ where: { id: { in: ids } }, select: PERSON });
  return rows.map(toPerson);
}

export async function setRole(id: number, role: Role, tx: Executor) {
  await tx.user.update({ where: { id }, data: { role } });
}

export async function setActive(id: number, active: boolean, tx: Executor) {
  await tx.user.update({ where: { id }, data: { active } });
}

export async function setPasswordHash(id: number, passwordHash: string, tx: Executor) {
  await tx.user.update({ where: { id }, data: { passwordHash } });
}
