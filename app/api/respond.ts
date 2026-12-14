// Route handlers give real HTTP status codes, using the same services as the pages.
import "server-only";
import { NextResponse } from "next/server";
import { AppError, toFailure } from "@/lib/errors";

export async function respond(work: () => Promise<unknown>, successStatus = 200) {
  try {
    const data = await work();
    return NextResponse.json({ ok: true, data }, { status: successStatus });
  } catch (err) {
    const failure = toFailure(err);
    return NextResponse.json(failure, { status: failure.status });
  }
}

export async function readJson(request: Request): Promise<unknown> {
  // Requiring JSON also stops another website from posting a plain HTML form here.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    throw new AppError(400, "Send the body as application/json.");
  }
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "The body is not valid JSON.");
  }
}
