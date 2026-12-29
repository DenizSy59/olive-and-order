"use client";

import { useActionState } from "react";
import { FormMessage } from "../_components/FormMessage";
import { emptyState } from "../_lib/form-state";
import { receiveAsOk } from "./actions";

/** The warehouse ticks several returns in the list and confirms them in one go. */
export default function BulkForm({ canTick, children }: { canTick: boolean; children: React.ReactNode }) {
  const [state, formAction, pending] = useActionState(receiveAsOk, emptyState);
  return (
    <form action={formAction}>
      <FormMessage state={state} />
      {children}
      {canTick && (
        <p>
          <button type="submit" className="btn btn-success" disabled={pending}>
            {pending ? "Saving…" : "Arrived and OK"}
          </button>{" "}
          <span className="text-muted">Marks the ticked returns as received and every item as resellable. Open a damaged one on its own.</span>
        </p>
      )}
    </form>
  );
}
