import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { formatDate } from "@/lib/domain/eligibility";
import { listMyOrders } from "@/lib/services/orders";
import { Problem } from "../_components/ui";
import { load } from "../_lib/load";

export const metadata: Metadata = { title: "My orders" };

export default async function OrdersPage() {
  const viewer = await getViewer();
  const { data: orders, problem } = await load(() => listMyOrders(viewer));
  if (problem) return <Problem problem={problem} />;

  return (
    <div className="card">
      <h1>My orders</h1>
      {orders.length === 0 ? (
        <p>You have no orders yet.</p>
      ) : (
        <ul className="list">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/orders/${order.id}`}>Order {order.id}</Link>
              <span className="muted">placed {formatDate(order.orderDate)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
