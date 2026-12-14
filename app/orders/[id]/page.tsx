import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { IdSchema } from "@/lib/schemas";
import { formatDate } from "@/lib/domain/eligibility";
import { getOrderForViewer } from "@/lib/services/orders";
import { PageHead, Panel, Problem, StatusBadge } from "../../_components/ui";
import { load } from "../../_lib/load";
import ReturnForm from "./ReturnForm";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = IdSchema.safeParse((await params).id);
  // only the number from the address; no order data goes into the title
  return { title: id.success ? `Order ${id.data}` : "Order" };
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const { data: order, problem } = await load(() => getOrderForViewer(viewer, id));
  if (problem) return <Problem problem={problem} />;
  const anythingLeft = order.lines.some((line) => line.remaining > 0);

  return (
    <>
      <PageHead title={`Order ${order.id}`} />
      <p>Placed {formatDate(order.orderDate)}.</p>
      {order.canReturn ? (
        <p className="flash flash-success notice mb-3">
          {order.specialApproved
            ? "A special review was approved for this order, so you can return items."
            : `You can return items until ${formatDate(order.lastReturnDay)}.`}
        </p>
      ) : (
        <p className="flash flash-warn warning mb-3">{order.windowMessage} You can still ask for a special review.</p>
      )}

      {order.returns.length > 0 && (
        <Panel title="Your return requests">
          <ul className="list-style-none">
            {order.returns.map((r) => (
              <li key={r.id} className="Box-row d-flex flex-justify-between flex-items-center">
                <Link href={`/returns/${r.id}`} className="text-bold">
                  Return {r.id}
                </Link>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Start a return">
        <div className="Box-body">
          {anythingLeft ? (
            <ReturnForm orderId={order.id} lines={order.lines} canReturn={order.canReturn} />
          ) : (
            <p>Every item of this order is already in a return request.</p>
          )}
        </div>
      </Panel>
    </>
  );
}
