import type { FormState } from "../_lib/form-state";

/** The message for the whole form. A message that belongs to one field is shown there instead. */
export function FormMessage({ state }: { state: FormState }) {
  const shownAtField = Object.values(state.errors ?? {}).some((messages) => messages?.[0] === state.message);
  return (
    <div aria-live="polite">
      {state.message && !shownAtField && <p className={state.ok ? "flash flash-success notice mb-3" : "flash flash-error error-box mb-3"}>{state.message}</p>}
    </div>
  );
}

/** Spread onto the input so a screen reader knows it is invalid and reads why. */
export function fieldProps(state: FormState, name: string) {
  const invalid = Boolean(state.errors?.[name]);
  return { "aria-invalid": invalid, "aria-describedby": invalid ? `${name}-error` : undefined };
}

// Always in the page, so that the change of text is announced.
export function FieldError({ state, name }: { state: FormState; name: string }) {
  return (
    <p className="field-error" id={`${name}-error`} role="status" aria-live="polite">
      {state.errors?.[name]?.[0]}
    </p>
  );
}
