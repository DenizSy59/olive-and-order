"use client";

import { useActionState } from "react";
import { openOrder } from "./actions";
import { FieldError, fieldProps, FormMessage } from "./_components/FormMessage";
import { emptyState } from "./_lib/form-state";

export default function LookupForm() {
  const [state, formAction, pending] = useActionState(openOrder, emptyState);
  return (
    <form action={formAction} className="form-group-gap" noValidate>
      <FormMessage state={state} />
      <label className="d-block mt-2 mb-1" htmlFor="orderId">Order number</label>
      <input id="orderId" name="orderId" className="form-control width-full" {...fieldProps(state, "orderId")} inputMode="numeric" defaultValue={state.values?.orderId} />
      <FieldError state={state} name="orderId" />
      <label className="d-block mt-2 mb-1" htmlFor="lookupCode">Lookup code</label>
      <input id="lookupCode" name="lookupCode" className="form-control width-full" {...fieldProps(state, "lookupCode")} autoComplete="off" defaultValue={state.values?.lookupCode} />
      <FieldError state={state} name="lookupCode" />
      <button type="submit" className="btn btn-primary btn-block mt-3" disabled={pending}>
        {pending ? "Checking…" : "Open my order"}
      </button>
    </form>
  );
}
