import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import * as auth from "../services/auth";

const COOKIE = "olive_session";

/** Who is making this request. Cached, so the layout and page ask the database once. */
export const getViewer = cache(async () => {
  const store = await cookies();
  return auth.viewerFromToken(store.get(COOKIE)?.value);
});

export async function setSessionCookie(token: string) {
  const store = await cookies();
  const previous = store.get(COOKIE)?.value;
  if (previous) await auth.endSession(previous);
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: auth.SESSION_HOURS * 3600,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await auth.endSession(token);
  store.delete(COOKIE);
}
