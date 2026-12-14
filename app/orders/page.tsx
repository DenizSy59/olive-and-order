import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { formatDate } from "@/lib/domain/eligibility";
import { listMyOrders } from "@/lib/services/orders";
import { Page, Problem } from "../_components/ui";
import { load } from "../_lib/load";

export const metadata: Metadata = { title: "My orders" };

export default async function OrdersPage() {
  const viewer = await getViewer();
  const { data: orders, problem } = await load(() => listMyOrders(viewer));
  if (problem) return <Problem problem={problem} />;

  return (
    <Page title="My orders">
      <div className="box box-primary">
        {orders.length === 0 ? (
          <div className="box-body">You have no orders yet.</div>
        ) : (
          <div className="box-body table-responsive no-padding">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Placed</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link href={`/orders/${order.id}`}>Order {order.id}</Link>
                    </td>
                    <td>{formatDate(order.orderDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Page>
  );
}
