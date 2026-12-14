import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { AppError } from "../errors";
import type { Viewer } from "../domain/types";
import * as ordersRepo from "../repositories/orders";
import * as sessionsRepo from "../repositories/sessions";
import * as usersRepo from "../repositories/users";
import { LoginSchema, LookupSchema, parseInput } from "../schemas";

const scryptAsync = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>;
export const SESSION_HOURS = 8;

export async function verifyPassword(password: string, stored: string) {
  const [, salt, hash] = stored.split("$");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = await scryptAsync(password, salt, expected.length);
  return timingSafeEqual(actual, expected);
}

// Only a hash of the token is stored, so a leaked sessions table cannot be replayed.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

async function startSession(owner: { userId: number } | { orderId: number }) {
  const token = randomBytes(32).toString("base64url");
  await sessionsRepo.create({
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + SESSION_HOURS * 3600_000),
    ...owner,
  });
  return token;
}

export async function login(input: unknown) {
  const { email, password } = parseInput(LoginSchema, input);
  const user = await usersRepo.findByEmail(email);
  // same message for both cases, so nobody can find out which emails exist
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError(401, "Wrong email or password.");
  }
  return { token: await startSession({ userId: user.id }), role: user.role };
}

export async function openWithLookupCode(input: unknown) {
  const { orderId, lookupCode } = parseInput(LookupSchema, input);
  const order = await ordersRepo.findById(orderId);
  if (!order || !sameText(order.lookupCode, lookupCode.toUpperCase())) {
    throw new AppError(401, "The order number or lookup code is wrong.");
  }
  return { token: await startSession({ orderId: order.id }), orderId: order.id };
}

function sameText(a: string, b: string) {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export async function viewerFromToken(token: string | undefined): Promise<Viewer | null> {
  if (!token) return null;
  const row = await sessionsRepo.findActive(hashToken(token));
  if (!row) return null;
  if (row.userId !== null) {
    return { kind: "user", user: { id: row.userId, name: row.name!, email: row.email!, role: row.role! } };
  }
  return { kind: "guest", orderId: row.orderId!, customerId: row.orderCustomerId! };
}

export async function endSession(token: string) {
  await sessionsRepo.remove(hashToken(token));
}
