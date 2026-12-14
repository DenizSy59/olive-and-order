import type { FieldErrors } from "@/lib/errors";

/** What every Server Action sends back to its form. */
export type FormState = {
  ok: boolean;
  message?: string;
  errors?: FieldErrors;
  values?: Record<string, string>;
};

export const emptyState: FormState = { ok: false };
