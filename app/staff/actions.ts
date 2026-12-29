"use server";

import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth/session";
import { toFailure } from "@/lib/errors";
import * as returns from "@/lib/services/returns";
import type { FormState } from "../_lib/form-state";

export async function receiveAsOk(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const { done, failed } = await returns.receiveAsOk(await getViewer(), { ids: formData.getAll("ids") });
    revalidatePath("/staff");
    for (const id of done) {
      revalidatePath(`/staff/returns/${id}`);
      revalidatePath(`/returns/${id}`);
    }
    const marked = `${done.length} ${done.length === 1 ? "return" : "returns"} marked arrived and OK.`;
    const problems = failed.map((f) => `Return ${f.id}: ${f.message}`).join(" ");
    return { ok: failed.length === 0, message: problems ? `${marked} ${problems}` : marked };
  } catch (err) {
    const { errors, ...failure } = toFailure(err);
    // the list has no field to put "tick at least one" beside, so it becomes the message
    return { ...failure, message: errors?.ids?.[0] ?? failure.message };
  }
}
