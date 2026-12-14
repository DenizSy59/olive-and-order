"use client";

import { useActionState } from "react";
import { openOrder } from "./actions";
import { FieldError, fieldProps, FormMessage } from "./_components/FormMessage";
import { emptyState } from "./_lib/form-state";

export default function LookupForm() {
  const [state, formAction, pending] = useActionState(openOrder, emptyState);
  return (
    <form action={formAction} className="stack" noValidate>
      <FormMessage state={state} />
      <label htmlFor="orderId">Order number</label>
      <input id="orderId" name="orderId" {...fieldProps(state, "orderId")} inputMode="numeric" defaultValue={state.values?.orderId} />
      <FieldError state={state} name="orderId" />
      <label htmlFor="lookupCode">Lookup code</label>
      <input id="lookupCode" name="lookupCode" {...fieldProps(state, "lookupCode")} autoComplete="off" defaultValue={state.values?.lookupCode} />
      <FieldError state={state} name="lookupCode" />
      <button type="submit" disabled={pending}>
        {pending ? "Checking…" : "Open my order"}
      </button>
    </form>
  );
}
