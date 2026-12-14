"use server";

import { redirect } from "next/navigation";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth/session";
import { toFailure } from "@/lib/errors";
import * as auth from "@/lib/services/auth";
import type { FormState } from "./_lib/form-state";

export async function openOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { orderId: String(formData.get("orderId") ?? ""), lookupCode: String(formData.get("lookupCode") ?? "") };
  let orderId: number;
  try {
    const session = await auth.openWithLookupCode(values);
    await setSessionCookie(session.token);
    orderId = session.orderId;
  } catch (err) {
    return { ...toFailure(err), values };
  }
  redirect(`/orders/${orderId}`); // outside try: redirect works by throwing
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "");
  let target: string;
  try {
    const session = await auth.login({ email, password: formData.get("password") });
    await setSessionCookie(session.token);
    target = session.role === "customer" ? "/orders" : "/staff";
  } catch (err) {
    return { ...toFailure(err), values: { email } };
  }
  redirect(target);
}

export async function signOut() {
  await clearSessionCookie();
  redirect("/");
}
