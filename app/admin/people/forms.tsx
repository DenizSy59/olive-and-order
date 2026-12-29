"use client";

import { useActionState } from "react";
import { type Role, ROLES, STAFF_ROLES } from "@/lib/domain/types";
import { FieldError, fieldProps, FormMessage } from "../../_components/FormMessage";
import { emptyState } from "../../_lib/form-state";
import { addPerson, changeRole, setActive, setPassword } from "./actions";

export function RoleForm({ id, name, role }: { id: number; name: string; role: Role }) {
  const [state, formAction, pending] = useActionState(changeRole.bind(null, id), emptyState);
  return (
    <form action={formAction} className="form-inline">
      <FormMessage state={state} />
      <select key={role} name="role" defaultValue={role} className="form-control" aria-label={`Role of ${name}`}>
        {STAFF_ROLES.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>{" "}
      <button type="submit" className="btn btn-default" disabled={pending} aria-label={`Save role of ${name}`}>
        Save
      </button>
    </form>
  );
}

export function AccountForm({ id, name, active }: { id: number; name: string; active: boolean }) {
  const [state, formAction, pending] = useActionState(setActive.bind(null, id), emptyState);
  return (
    <form action={formAction}>
      <FormMessage state={state} />
      <input type="hidden" name="active" value={active ? "false" : "true"} />
      <span className={`label ${active ? "label-success" : "label-default"}`}>{active ? "On" : "Off"}</span>{" "}
      <button
        type="submit"
        className={`btn btn-xs ${active ? "btn-danger" : "btn-success"}`}
        disabled={pending}
        aria-label={`Turn ${active ? "off" : "on"} ${name}`}
      >
        {active ? "Turn off" : "Turn on"}
      </button>
    </form>
  );
}

export function PasswordForm({ id, name }: { id: number; name: string }) {
  const [state, formAction, pending] = useActionState(setPassword.bind(null, id), emptyState);
  return (
    <form action={formAction} className="form-inline" noValidate>
      <FormMessage state={state} />
      <input name="password" type="password" className="form-control" autoComplete="new-password" aria-label={`New password for ${name}`} />{" "}
      <button type="submit" className="btn btn-default" disabled={pending} aria-label={`Set password of ${name}`}>
        Set
      </button>
    </form>
  );
}

export function AddPersonForm() {
  const [state, formAction, pending] = useActionState(addPerson, emptyState);
  return (
    <form action={formAction} noValidate>
      <FormMessage state={state} />
      <label htmlFor="name">Name</label>
      <input id="name" name="name" className="form-control" autoComplete="off" defaultValue={state.values?.name} {...fieldProps(state, "name")} />
      <FieldError state={state} name="name" />

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" className="form-control" autoComplete="off" defaultValue={state.values?.email} {...fieldProps(state, "email")} />
      <FieldError state={state} name="email" />

      <label htmlFor="role">Role</label>
      <select key={state.values?.role ?? ""} id="role" name="role" className="form-control" defaultValue={state.values?.role ?? ""} {...fieldProps(state, "role")}>
        <option value="">Choose a role</option>
        {ROLES.map((role) => (
          <option key={role} value={role}>
            {role}
          </option>
        ))}
      </select>
      <FieldError state={state} name="role" />

      <label htmlFor="password">First password</label>
      <input id="password" name="password" type="password" className="form-control" autoComplete="new-password" {...fieldProps(state, "password")} />
      <FieldError state={state} name="password" />
      <p className="help-block">At least 10 characters. Give it to the person yourself: the app sends no email.</p>

      <button type="submit" className="btn btn-primary" disabled={pending}>
        Add person
      </button>
    </form>
  );
}
