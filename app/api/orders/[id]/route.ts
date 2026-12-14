import { getViewer } from "@/lib/auth/session";
import { getOrderForViewer } from "@/lib/services/orders";
import { respond } from "../../respond";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return respond(async () => getOrderForViewer(await getViewer(), id));
}
