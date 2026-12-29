"use server";

import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth/session";
import { toFailure } from "@/lib/errors";
import * as people from "@/lib/services/people";
import type { FormState } from "../../_lib/form-state";

export async function addPerson(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
  };
  const password = String(formData.get("password") ?? "");
  try {
    const { name } = await people.addPerson(await getViewer(), { ...values, password });
    revalidatePath("/admin/people");
    return { ok: true, message: `${name} was added.` };
  } catch (err) {
    return { ...toFailure(err), values }; // the password is never sent back
  }
}

export async function changeRole(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await people.changeRole(await getViewer(), id, { role: formData.get("role") });
    revalidatePath("/admin/people");
    return { ok: true, message: "Role saved." };
  } catch (err) {
    return toFailure(err);
  }
}

export async function setActive(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const { active } = await people.setActive(await getViewer(), id, { active: formData.get("active") });
    revalidatePath("/admin/people");
    return { ok: true, message: active ? "Account turned on." : "Account turned off." };
  } catch (err) {
    return toFailure(err);
  }
}

export async function setPassword(id: number, _prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await people.setPassword(await getViewer(), id, { password: String(formData.get("password") ?? "") });
    revalidatePath("/admin/people");
    return { ok: true, message: "New password saved." };
  } catch (err) {
    const { errors, ...failure } = toFailure(err);
    return { ...failure, message: errors?.password?.[0] ?? failure.message };
  }
}
