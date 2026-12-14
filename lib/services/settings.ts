import "server-only";
import * as settingsRepo from "../repositories/settings";
import type { Executor } from "../repositories/db";
import type { Viewer } from "../domain/types";
import { parseInput, WindowSchema } from "../schemas";
import { requireRole } from "./access";

export async function getWindowDays(db?: Executor) {
  const value = await settingsRepo.get("returnWindowDays", db);
  return value === undefined ? 30 : Number(value);
}

export async function setWindowDays(viewer: Viewer | null, input: unknown) {
  requireRole(viewer, "admin");
  const { days } = parseInput(WindowSchema, input);
  await settingsRepo.set("returnWindowDays", String(days));
  return days;
}
