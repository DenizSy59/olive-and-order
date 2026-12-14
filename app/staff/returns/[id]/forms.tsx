"use client";

import { useActionState } from "react";
import type { Inspection, ReturnStatus } from "@/lib/domain/types";
import { FieldError, fieldProps, FormMessage } from "../../../_components/FormMessage";
import { emptyState } from "../../../_lib/form-state";
import { addNote, changeStatus, saveInspection } from "./actions";

const BUTTON_LABELS: Partial<Record<ReturnStatus, string>> = {
  Approved: "Approve",
  Rejected: "Reject",
  Escalated: "Escalate to administrator",
  Received: "Mark items received",
  Closed: "Close request",
};

export function StatusForm({ id, next, needsReason }: { id: number; next: ReturnStatus[]; needsReason: boolean }) {
  const [state, formAction, pending] = useActionState(changeStatus.bind(null, id), emptyState);
  return (
    <form action={formAction} className="form-group-gap">
      <FormMessage state={state} />
      {needsReason && next.length > 0 && (
        <>
          <label className="d-block mt-2 mb-1" htmlFor="reason">Reason or note for this decision</label>
          <textarea id="reason" name="reason" className="form-control width-full" {...fieldProps(state, "reason")} rows={2} defaultValue={state.values?.reason} />
          <FieldError state={state} name="reason" />
        </>
      )}
      <div className="d-flex flex-wrap" style={{ gap: 8 }}>
        {next.map((to) => (
          <button key={to} type="submit" name="to" value={to} disabled={pending} className={`btn ${to === "Rejected" ? "btn-danger" : "btn-primary"}`}>
            {BUTTON_LABELS[to] ?? to}
          </button>
        ))}
      </div>
    </form>
  );
}

export function InspectionForm({
  id,
  lines,
}: {
  id: number;
  lines: { id: number; product: string; quantity: number; inspection: Inspection | null }[];
}) {
  const [state, formAction, pending] = useActionState(saveInspection.bind(null, id), emptyState);
  return (
    <form action={formAction} className="form-group-gap">
      <FormMessage state={state} />
      {lines.map((line) => (
        <fieldset key={line.id} className="border-0">
          <legend className="text-bold">
            {line.quantity} × {line.product}
          </legend>
          <label className="d-block text-normal">
            <input
              type="radio"
              name={`result-${line.id}`}
              value="resellable"
              required
              defaultChecked={state.values?.[`result-${line.id}`] === "resellable"}
            />{" "}
            Resellable
          </label>
          <label className="d-block text-normal">
            <input
              type="radio"
              name={`result-${line.id}`}
              value="damaged"
              defaultChecked={state.values?.[`result-${line.id}`] === "damaged"}
            />{" "}
            Damaged
          </label>
        </fieldset>
      ))}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        Save inspection
      </button>
    </form>
  );
}

export function NoteForm({ id }: { id: number }) {
  const [state, formAction, pending] = useActionState(addNote.bind(null, id), emptyState);
  return (
    <form action={formAction} className="form-group-gap">
      <FormMessage state={state} />
      <label className="d-block mt-2 mb-1" htmlFor="text">New internal note</label>
      <textarea id="text" name="text" className="form-control width-full" {...fieldProps(state, "text")} rows={2} defaultValue={state.values?.text} />
      <FieldError state={state} name="text" />
      <button type="submit" className="btn" disabled={pending}>
        Add note
      </button>
    </form>
  );
}
