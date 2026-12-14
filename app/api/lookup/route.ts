import { setSessionCookie } from "@/lib/auth/session";
import { openWithLookupCode } from "@/lib/services/auth";
import { readJson, respond } from "../respond";

export async function POST(request: Request) {
  return respond(async () => {
    const session = await openWithLookupCode(await readJson(request));
    await setSessionCookie(session.token);
    return { orderId: session.orderId };
  });
}
