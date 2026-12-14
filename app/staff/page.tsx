import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { STATUSES } from "@/lib/domain/types";
import { listQueue } from "@/lib/services/returns";
import { Problem, StatusBadge } from "../_components/ui";
import { formatDateTime } from "../_lib/format";
import { load } from "../_lib/load";

export const metadata: Metadata = { title: "Return queue" };

export default async function QueuePage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string }> }) {
  const query = await searchParams;
  const viewer = await getViewer();
  const { data: queue, problem } = await load(() => listQueue(viewer, query));
  if (problem) return <Problem problem={problem} />;

  const href = (page: number, status = queue.status) => ({
    pathname: "/staff",
    query: { ...(status ? { status } : {}), page },
  });

  return (
    <div className="card">
      <h1>Return queue</h1>
      <nav aria-label="Filter by status" className="filters">
        <Link href="/staff" aria-current={queue.status ? undefined : "page"}>
          All
        </Link>
        {STATUSES.map((status) => (
          <Link key={status} href={href(1, status)} aria-current={queue.status === status ? "page" : undefined}>
            {status}
          </Link>
        ))}
      </nav>

      {queue.items.length === 0 ? (
        <p>No requests here.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Request</th>
                <th scope="col">Customer</th>
                <th scope="col">Order</th>
                <th scope="col">Status</th>
                <th scope="col">Created</th>
              </tr>
            </thead>
            <tbody>
              {queue.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link href={`/staff/returns/${item.id}`}>Return {item.id}</Link>
                    {item.isSpecialCase && <span className="badge badge-escalated">Special case</span>}
                  </td>
                  <td>{item.customerName}</td>
                  <td>{item.orderId}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>{formatDateTime(item.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <nav aria-label="Pages" className="pager">
        {queue.page > 1 ? <Link href={href(queue.page - 1)}>← Newer</Link> : <span />}
        <span>
          Page {queue.page} of {queue.pageCount} ({queue.total} requests)
        </span>
        {queue.page < queue.pageCount ? <Link href={href(queue.page + 1)}>Older →</Link> : <span />}
      </nav>
    </div>
  );
}
