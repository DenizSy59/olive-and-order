// Role and ownership checks. The server calls these for every request.
import "server-only";
import { AppError } from "../errors";
import type { Role, User, Viewer } from "../domain/types";

export function requireViewer(viewer: Viewer | null): Viewer {
  if (!viewer) throw new AppError(401, "Please log in or open your order with its lookup code.");
  return viewer;
}

export function requireRole(viewer: Viewer | null, ...roles: Role[]): User {
  const known = requireViewer(viewer);
  if (known.kind !== "user" || !roles.includes(known.user.role)) {
    throw new AppError(403, "You are not allowed to do this.");
  }
  return known.user;
}

/** A customer only ever reaches their own orders (FR-02). Returns the acting customer's id. */
export function requireOrderOwner(viewer: Viewer | null, order: { id: number; customerId: number }): number {
  const known = requireViewer(viewer);
  const owns =
    known.kind === "guest"
      ? known.orderId === order.id
      : known.user.role === "customer" && known.user.id === order.customerId;
  if (!owns) throw new AppError(403, "This order belongs to someone else.");
  return order.customerId;
}
