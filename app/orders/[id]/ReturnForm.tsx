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
    <form action={formAction} onSubmit={submit}  noValidate>
      <FormMessage state={state} />

      <fieldset>
        <legend className="h4">Which items, and how many?</legend>
        <table className="table table-bordered">
          <tbody>
            {lines.map((line) => (
              <tr key={line.id}>
                <td>
                  <label htmlFor={`qty-${line.id}`}>
                    {line.product}
                    <span className="help-block">
                      {" "}
                      ordered {line.quantity}, can still return {line.remaining}
                    </span>
                  </label>
                </td>
                <td style={{ width: 120 }}>
                  <input {...bind(`qty-${line.id}`)} {...fieldProps(state, "lines")} className="form-control qty" type="number" min={0} placeholder="0" disabled={line.remaining === 0} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </fieldset>
      <FieldError state={state} name="lines" />

      <label htmlFor="reasonCategory">Reason</label>
      <select {...bind("reasonCategory")} className="form-control">
        <option value="">Choose a reason</option>
        {REASON_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {REASON_LABELS[category]}
          </option>
        ))}
      </select>
      <FieldError state={state} name="reasonCategory" />

      <label htmlFor="reason">Tell us more</label>
      <textarea {...bind("reason")} className="form-control" rows={3} />
      <FieldError state={state} name="reason" />

      <label htmlFor="outcome">What would you like?</label>
      <select {...bind("outcome")} className="form-control">
        {OUTCOMES.map((outcome) => (
          <option key={outcome} value={outcome}>
            {outcome === "refund" ? "Refund" : "Exchange"}
          </option>
        ))}
      </select>

      <div className="checkbox">
        <label>
          <input type="checkbox" name="special" checked={special} onChange={(e) => setSpecial(e.target.checked)} />
          Ask for a special review (something unusual happened)
        </label>
      </div>
      {special && (
        <>
          <label htmlFor="explanation">What happened?</label>
          <textarea {...bind("explanation")} className="form-control" rows={3} />
          <FieldError state={state} name="explanation" />
        </>
      )}

      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? "Sending…" : special ? "Ask for special review" : canReturn ? "Start return" : "Try to start a return"}
      </button>
    </form>
  );
}
