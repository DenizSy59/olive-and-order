"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth/session";
import { toFailure } from "@/lib/errors";
import { createReturn } from "@/lib/services/returns";
import type { FormState } from "../../_lib/form-state";

export async function startReturn(orderId: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const text = (name: string) => String(formData.get(name) ?? "");
  // one "qty-<orderLineId>" field per item; an empty box means 0
  const lines = [...formData.keys()]
    .filter((key) => key.startsWith("qty-"))
    .map((key) => ({ orderLineId: Number(key.slice(4)), quantity: Number(text(key) || 0) }));

  let returnId: number;
  try {
    const created = await createReturn(await getViewer(), {
      orderId,
      lines,
      outcome: text("outcome"),
      reasonCategory: text("reasonCategory"),
      reason: text("reason"),
      special: formData.get("special") === "on",
      explanation: text("explanation") || undefined,
    });
    returnId = created.id;
  } catch (err) {
    return toFailure(err);
  }
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/staff");
  redirect(`/returns/${returnId}?new=1`);
}
