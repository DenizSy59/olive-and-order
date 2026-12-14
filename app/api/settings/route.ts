import { getViewer } from "@/lib/auth/session";
import { setWindowDays } from "@/lib/services/settings";
import { readJson, respond } from "../respond";

export async function PUT(request: Request) {
  return respond(async () => ({ days: await setWindowDays(await getViewer(), await readJson(request)) }));
}
