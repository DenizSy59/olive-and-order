import { getViewer } from "@/lib/auth/session";
import { getCustomerView } from "@/lib/services/returns";
import { respond } from "../../respond";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return respond(async () => getCustomerView(await getViewer(), id));
}
