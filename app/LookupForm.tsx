"use client";

import { useActionState } from "react";
import { openOrder } from "./actions";
import { FieldError, fieldProps, FormMessage } from "./_components/FormMessage";
import { emptyState } from "./_lib/form-state";

export default function LookupForm() {
  const [state, formAction, pending] = useActionState(openOrder, emptyState);
  return (
    <form action={formAction}  noValidate>
      <FormMessage state={state} />
      <label htmlFor="orderId">Order number</label>
      <input id="orderId" name="orderId" className="form-control" {...fieldProps(state, "orderId")} inputMode="numeric" defaultValue={state.values?.orderId} />
      <FieldError state={state} name="orderId" />
      <label htmlFor="lookupCode">Lookup code</label>
      <input id="lookupCode" name="lookupCode" className="form-control" {...fieldProps(state, "lookupCode")} autoComplete="off" defaultValue={state.values?.lookupCode} />
      <FieldError state={state} name="lookupCode" />
      <button type="submit" className="btn btn-primary btn-block btn-flat" disabled={pending}>
        {pending ? "Checking…" : "Open my order"}
      </button>
    </form>
  );
}
