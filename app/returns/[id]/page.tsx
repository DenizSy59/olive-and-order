import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { IdSchema } from "@/lib/schemas";
import { getCustomerView } from "@/lib/services/returns";
import { PageHead, Panel, Problem, StatusBadge } from "../../_components/ui";
import { formatDateTime } from "../../_lib/format";
import { load } from "../../_lib/load";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = IdSchema.safeParse((await params).id);
  // only the number from the address; no order data goes into the title
  return { title: id.success ? `Return ${id.data}` : "Return" };
}

export default async function ReturnStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const viewer = await getViewer();
  const { data: view, problem } = await load(() => getCustomerView(viewer, id));
  if (problem) return <Problem problem={problem} />;

  return (
    <>
      {query.new && (
        <p className="flash flash-success notice mb-3" role="status">
          Your request was saved. Its number is {view.id}.
        </p>
      )}
      <PageHead title={`Return ${view.id}`} />
      <p>
        Current status: <StatusBadge status={view.status} />
      </p>
      <p>
        <Link href={`/orders/${view.orderId}`}>Back to order {view.orderId}</Link>
      </p>
      {view.isSpecialCase && !view.decision && (
        <p className="flash flash-warn warning mb-3">This is a special case. Staff are reviewing it.</p>
      )}
      {view.decision && (
        <p className={`flash mb-3 ${view.decision.decision === "approved" ? "flash-success notice" : "flash-warn warning"}`}>
          Special review {view.decision.decision} on {formatDateTime(view.decision.at)}: {view.decision.reason}
        </p>
      )}

      <Panel title="Items">
        <ul className="list-style-none">
          {view.lines.map((line) => (
            <li key={line.id} className="Box-row">
              {line.quantity} × {line.product}
            </li>
          ))}
        </ul>
        <div className="Box-footer">
          <p>
            Reason: {view.reasonLabel}. {view.reason}
          </p>
          <p className="mb-0">You asked for: {view.outcome}. No money is moved by this app.</p>
        </div>
      </Panel>

      <h2 className="f4 text-normal mt-4">Progress</h2>
      <ol className="list-style-none">
        {view.history.map((step) => (
          <li key={step.id} className="TimelineItem">
            <div className="TimelineItem-badge" aria-hidden="true">
              •
            </div>
            <div className="TimelineItem-body">
              <StatusBadge status={step.status} /> <span className="text-gray ml-2">{formatDateTime(step.at)}</span>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
