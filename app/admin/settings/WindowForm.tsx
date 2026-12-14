"use client";

import { useActionState } from "react";
import { FieldError, fieldProps, FormMessage } from "../../_components/FormMessage";
import { emptyState } from "../../_lib/form-state";
import { saveWindow } from "./actions";

export default function WindowForm({ days }: { days: number }) {
  const [state, formAction, pending] = useActionState(saveWindow, emptyState);
  return (
    <form action={formAction}  noValidate>
      <FormMessage state={state} />
      <label htmlFor="days">Return window in days</label>
      <input id="days" name="days" className="form-control" {...fieldProps(state, "days")} inputMode="numeric" defaultValue={state.values?.days ?? days} />
      <FieldError state={state} name="days" />
      <button type="submit" className="btn btn-primary" disabled={pending}>
        Save
      </button>
    </form>
  );
}
