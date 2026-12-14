import { getViewer } from "@/lib/auth/session";
import { createReturn } from "@/lib/services/returns";
import { readJson, respond } from "../respond";

export async function POST(request: Request) {
  return respond(async () => createReturn(await getViewer(), await readJson(request)), 201);
}
