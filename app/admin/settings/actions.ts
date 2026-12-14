"use server";

import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth/session";
import { toFailure } from "@/lib/errors";
import { setWindowDays } from "@/lib/services/settings";
import type { FormState } from "../../_lib/form-state";

export async function saveWindow(_prev: FormState, formData: FormData): Promise<FormState> {
  const days = String(formData.get("days") ?? "");
  try {
    const saved = await setWindowDays(await getViewer(), { days });
    revalidatePath("/admin/settings");
    return { ok: true, message: `The return window is now ${saved} days.`, values: { days: String(saved) } };
  } catch (err) {
    return { ...toFailure(err), values: { days } };
  }
}
