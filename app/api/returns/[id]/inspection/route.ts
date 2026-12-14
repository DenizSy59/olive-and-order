import { getViewer } from "@/lib/auth/session";
import { inspect } from "@/lib/services/returns";
import { readJson, respond } from "../../../respond";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return respond(async () => inspect(await getViewer(), id, await readJson(request)), 200);
}
