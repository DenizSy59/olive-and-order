import { getViewer } from "@/lib/auth/session";
import { addNote } from "@/lib/services/returns";
import { readJson, respond } from "../../../respond";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return respond(async () => addNote(await getViewer(), id, await readJson(request)), 201);
}
