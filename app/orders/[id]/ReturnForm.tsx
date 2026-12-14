"use client";

import { startTransition, useActionState, useState } from "react";
import { OUTCOMES, REASON_CATEGORIES, REASON_LABELS } from "@/lib/domain/types";
import { FieldError, fieldProps, FormMessage } from "../../_components/FormMessage";
import { emptyState } from "../../_lib/form-state";
import { startReturn } from "./actions";

type Line = { id: number; product: string; quantity: number; remaining: number };

export default function ReturnForm({ orderId, lines, canReturn }: { orderId: number; lines: Line[]; canReturn: boolean }) {
  const [state, formAction, pending] = useActionState(startReturn.bind(null, orderId), emptyState);
  // Controlled inputs: what the customer typed stays put when the server refuses the request.
  const [fields, setFields] = useState<Record<string, string>>({ outcome: "refund", reasonCategory: "" });
  const [special, setSpecial] = useState(false);
  const bind = (name: string) => ({
    id: name,
    name,
    ...fieldProps(state, name),
    value: fields[name] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setFields((current) => ({ ...current, [name]: e.target.value })),
  });

  // React 19 resets a form after its action, which emptied the reason dropdown whenever
  // the server refused a request (docs/bugs.md). Submitting through onSubmit avoids the
  // reset; `action` stays so that a click before the page has loaded still works.
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => formAction(formData));
  };

  return (
    <form action={formAction} onSubmit={submit} className="form-group-gap" noValidate>
      <FormMessage state={state} />

      <fieldset className="Box">
        <legend className="sr-only">Which items, and how many?</legend>
        <div className="Box-header text-bold" aria-hidden="true">
          Which items, and how many?
        </div>
        {lines.map((line) => (
          <div key={line.id} className="Box-row d-flex flex-items-center flex-justify-between">
            <label className="d-block mt-2 mb-1" htmlFor={`qty-${line.id}`}>
              {line.product}
              <span className="d-block text-gray text-small text-normal">
                {" "}
                ordered {line.quantity}, can still return {line.remaining}
              </span>
            </label>
            <input {...bind(`qty-${line.id}`)} {...fieldProps(state, "lines")} className="form-control qty" type="number" min={0} placeholder="0" disabled={line.remaining === 0} />
          </div>
        ))}
        </fieldset>
      <FieldError state={state} name="lines" />

      <label className="d-block mt-2 mb-1" htmlFor="reasonCategory">Reason</label>
      <select {...bind("reasonCategory")} className="form-select">
        <option value="">Choose a reason</option>
        {REASON_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {REASON_LABELS[category]}
          </option>
        ))}
      </select>
      <FieldError state={state} name="reasonCategory" />

      <label className="d-block mt-2 mb-1" htmlFor="reason">Tell us more</label>
      <textarea {...bind("reason")} className="form-control width-full" rows={3} />
      <FieldError state={state} name="reason" />

      <label className="d-block mt-2 mb-1" htmlFor="outcome">What would you like?</label>
      <select {...bind("outcome")} className="form-select">
        {OUTCOMES.map((outcome) => (
          <option key={outcome} value={outcome}>
            {outcome === "refund" ? "Refund" : "Exchange"}
          </option>
        ))}
      </select>

      <label className="d-block text-normal py-2">
        <input type="checkbox" name="special" checked={special} onChange={(e) => setSpecial(e.target.checked)} />{" "}
        Ask for a special review (something unusual happened)
      </label>
      {special && (
        <>
          <label className="d-block mt-2 mb-1" htmlFor="explanation">What happened?</label>
          <textarea {...bind("explanation")} className="form-control width-full" rows={3} />
          <FieldError state={state} name="explanation" />
        </>
      )}

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Sending…" : special ? "Ask for special review" : canReturn ? "Start return" : "Try to start a return"}
      </button>
    </form>
  );
}
