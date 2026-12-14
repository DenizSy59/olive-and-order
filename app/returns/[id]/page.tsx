import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { IdSchema } from "@/lib/schemas";
import { getCustomerView } from "@/lib/services/returns";
import { Problem, StatusBadge } from "../../_components/ui";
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
      <div className="card">
        {query.new && (
          <p className="notice" role="status">
            Your request was saved. Its number is {view.id}.
          </p>
        )}
        <h1>Return {view.id}</h1>
        <p>
          Current status: <StatusBadge status={view.status} />
        </p>
        <p>
          <Link href={`/orders/${view.orderId}`}>Back to order {view.orderId}</Link>
        </p>
        {view.isSpecialCase && !view.decision && <p className="warning">This is a special case. Staff are reviewing it.</p>}
        {view.decision && (
          <p className={view.decision.decision === "approved" ? "notice" : "warning"}>
            Special review {view.decision.decision} on {formatDateTime(view.decision.at)}: {view.decision.reason}
          </p>
        )}
      </div>

      <div className="card">
        <h2>Items</h2>
        <ul>
          {view.lines.map((line) => (
            <li key={line.id}>
              {line.quantity} × {line.product}
            </li>
          ))}
        </ul>
        <p>
          Reason: {view.reasonLabel}. {view.reason}
        </p>
        <p>You asked for: {view.outcome}. No money is moved by this app.</p>
      </div>

      <div className="card">
        <h2>Progress</h2>
        <ol className="timeline">
          {view.history.map((step) => (
            <li key={step.id}>
              <StatusBadge status={step.status} /> <span className="muted">{formatDateTime(step.at)}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
