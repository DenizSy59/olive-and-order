import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { STATUSES } from "@/lib/domain/types";
import { listQueue } from "@/lib/services/returns";
import { PageHead, Problem, SpecialLabel, StatusBadge } from "../_components/ui";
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
    <>
      <PageHead title="Return queue" />
      <nav aria-label="Filter by status" className="subnav">
        <Link href="/staff" className={`subnav-item ${queue.status ? "" : "selected"}`} aria-current={queue.status ? undefined : "page"}>
          All
        </Link>
        {STATUSES.map((status) => (
          <Link key={status} href={href(1, status)} className={`subnav-item ${queue.status === status ? "selected" : ""}`} aria-current={queue.status === status ? "page" : undefined}>
            {status}
          </Link>
        ))}
      </nav>

      {queue.items.length === 0 ? (
        <div className="blankslate">
          <p>No requests here.</p>
        </div>
      ) : (
        <div className="Box">
          <div className="Box-header text-bold">{queue.total} requests</div>
          <ul className="list-style-none">
            {queue.items.map((item) => (
              <li key={item.id} className="Box-row Box-row--hover-gray d-flex flex-justify-between flex-items-start">
                <div>
                  <Link href={`/staff/returns/${item.id}`} className="f4 text-bold link-gray-dark">
                    Return {item.id}
                  </Link>
                  {item.isSpecialCase && <SpecialLabel />}
                  <div className="text-gray text-small mt-1">
                    Order {item.orderId} opened on {formatDateTime(item.createdAt)} by {item.customerName}
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <nav aria-label="Pages" className="paginate-container text-center">
        <div className="pagination">
          {queue.page > 1 ? (
            <Link href={href(queue.page - 1)} className="previous_page">
              Newer
            </Link>
          ) : (
            <span className="previous_page disabled">Newer</span>
          )}
          {queue.page < queue.pageCount ? (
            <Link href={href(queue.page + 1)} className="next_page">
              Older
            </Link>
          ) : (
            <span className="next_page disabled">Older</span>
          )}
        </div>
        <p className="text-gray text-small mt-2">
          Page {queue.page} of {queue.pageCount} ({queue.total} requests)
        </p>
      </nav>
    </>
  );
}
