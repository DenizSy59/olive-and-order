import "server-only";
import { notFound, redirect } from "next/navigation";
import { AppError } from "@/lib/errors";

/** Runs a page's data loading and turns the expected errors into screens. */
export async function load<T>(work: () => Promise<T>): Promise<{ data: T; problem?: never } | { data?: never; problem: AppError }> {
  try {
    return { data: await work() };
  } catch (err) {
    if (!(err instanceof AppError)) throw err; // error.tsx shows a general message
    if (err.status === 401) redirect("/");
    if (err.status === 404) notFound();
    return { problem: err };
  }
}
