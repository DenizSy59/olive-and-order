import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { formatDate } from "@/lib/domain/eligibility";
import { listMyOrders } from "@/lib/services/orders";
import { PageHead, Problem } from "../_components/ui";
import { load } from "../_lib/load";

export const metadata: Metadata = { title: "My orders" };

export default async function OrdersPage() {
  const viewer = await getViewer();
  const { data: orders, problem } = await load(() => listMyOrders(viewer));
  if (problem) return <Problem problem={problem} />;

  return (
    <>
      <PageHead title="My orders" />
      {orders.length === 0 ? (
        <div className="blankslate">
          <p>You have no orders yet.</p>
        </div>
      ) : (
        <ul className="Box list-style-none">
          {orders.map((order) => (
            <li key={order.id} className="Box-row Box-row--hover-gray">
              <Link href={`/orders/${order.id}`} className="text-bold">
                Order {order.id}
              </Link>
              <div className="text-gray text-small">placed {formatDate(order.orderDate)}</div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
