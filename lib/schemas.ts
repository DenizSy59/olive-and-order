// Zod checks for everything that comes from outside (forms, URLs, API bodies).
import { z } from "zod";
import { AppError } from "./errors";
import { INSPECTIONS, OUTCOMES, REASON_CATEGORIES, STATUSES } from "./domain/types";

export const IdSchema = z.coerce.number().int().positive().max(2_147_483_647);
export const PageSchema = z.coerce.number().int().min(1).max(100_000).catch(1);

export const LookupSchema = z.object({
  orderId: z.coerce.number({ error: "Enter your order number." }).int("Enter your order number.").positive("Enter your order number.").max(2_147_483_647, "Enter your order number."),
  lookupCode: z.string({ error: "Enter your lookup code." }).trim().min(1, "Enter your lookup code.").max(50),
});

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").max(200),
});

export const CreateReturnSchema = z
  .object({
    orderId: IdSchema,
    outcome: z.enum(OUTCOMES),
    reasonCategory: z.enum(REASON_CATEGORIES, { error: "Choose a reason." }),
    reason: z.string().trim().min(5, "Write at least 5 characters.").max(500),
    special: z.boolean().default(false),
    explanation: z.string().trim().max(1000).optional(),
    lines: z
      .array(
        z.object({
          orderLineId: IdSchema,
          quantity: z.number().int("Use whole numbers.").min(0, "Quantity cannot be negative."),
        }),
      )
      .transform((lines) => lines.filter((l) => l.quantity > 0))
      .pipe(z.array(z.any()).min(1, "Choose at least one item.")),
  })
  .superRefine((value, ctx) => {
    if (value.special && (value.explanation ?? "").length < 10) {
      ctx.addIssue({ code: "custom", path: ["explanation"], message: "Explain what happened (at least 10 characters)." });
    }
  });
export type CreateReturnInput = {
  orderId: number;
  outcome: (typeof OUTCOMES)[number];
  reasonCategory: (typeof REASON_CATEGORIES)[number];
  reason: string;
  special: boolean;
  explanation?: string;
  lines: { orderLineId: number; quantity: number }[];
};

export const ChangeStatusSchema = z.object({
  to: z.enum(STATUSES),
  reason: z.string().trim().max(1000).optional(),
});

export const InspectionSchema = z.object({
  results: z
    .array(z.object({ returnLineId: IdSchema, result: z.enum(INSPECTIONS, { error: "Choose a result for every item." }) }))
    .min(1),
});

export const NoteSchema = z.object({
  text: z.string().trim().min(1, "Write a note first.").max(1000),
});

export const WindowSchema = z.object({
  // an empty box must not silently become 0
  days: z
    .string()
    .trim()
    .min(1, "Enter a number of days.")
    .transform(Number)
    .pipe(z.number({ error: "Enter a number of days." }).int("Use whole days.").min(0, "Cannot be negative.").max(365, "At most 365 days.")),
});

/** safeParse that reports failures in the shared error shape (400). */
export function parseInput<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    throw new AppError(400, "Please check the form.", fieldErrors as Record<string, string[]>);
  }
  return parsed.data;
}
