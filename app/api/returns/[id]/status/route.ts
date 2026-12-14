import { getViewer } from "@/lib/auth/session";
import { changeStatus } from "@/lib/services/returns";
import { readJson, respond } from "../../../respond";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return respond(async () => changeStatus(await getViewer(), id, await readJson(request)), 200);
}
