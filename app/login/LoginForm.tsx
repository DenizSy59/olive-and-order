"use client";

import { useActionState } from "react";
import { signIn } from "../actions";
import { FieldError, fieldProps, FormMessage } from "../_components/FormMessage";
import { emptyState } from "../_lib/form-state";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, emptyState);
  return (
    <form action={formAction} className="form-group-gap" noValidate>
      <FormMessage state={state} />
      <label className="d-block mt-2 mb-1" htmlFor="email">Email</label>
      <input id="email" name="email" className="form-control width-full" {...fieldProps(state, "email")} type="email" autoComplete="username" defaultValue={state.values?.email} />
      <FieldError state={state} name="email" />
      <label className="d-block mt-2 mb-1" htmlFor="password">Password</label>
      <input id="password" name="password" className="form-control width-full" {...fieldProps(state, "password")} type="password" autoComplete="current-password" />
      <FieldError state={state} name="password" />
      <button type="submit" className="btn btn-primary btn-block mt-3" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
