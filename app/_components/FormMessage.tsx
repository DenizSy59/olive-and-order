import type { FormState } from "../_lib/form-state";

/** Announced by screen readers when it changes. */
export function FormMessage({ state }: { state: FormState }) {
  return (
    <div aria-live="polite">
      {state.message && <p className={state.ok ? "notice" : "error-box"}>{state.message}</p>}
    </div>
  );
}

export function FieldError({ state, name }: { state: FormState; name: string }) {
  const message = state.errors?.[name]?.[0];
  if (!message || message === state.message) return null;
  return (
    <p className="field-error" id={`${name}-error`}>
      {message}
    </p>
  );
}
