import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { IdSchema } from "@/lib/schemas";
import { formatDate } from "@/lib/domain/eligibility";
import { nextStatuses } from "@/lib/domain/status";
import { getStaffView } from "@/lib/services/returns";
import { PageHead, Panel, Problem, SpecialLabel, StatusBadge } from "../../../_components/ui";
import { formatDateTime } from "../../../_lib/format";
import { load } from "../../../_lib/load";
import { InspectionForm, NoteForm, StatusForm } from "./forms";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = IdSchema.safeParse((await params).id);
  // only the number from the address; no order data goes into the title
  return { title: id.success ? `Handle return ${id.data}` : "Handle return" };
}

export default async function StaffReturnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const { data: view, problem } = await load(() => getStaffView(viewer, id));
  if (problem) return <Problem problem={problem} />;

  const role = viewer?.kind === "user" ? viewer.user.role : "customer";
  const next = nextStatuses(view.status, role, view.isSpecialCase).filter((status) => status !== "Inspected");
  // Shown from "Approved" on, so the server's refusal of an early inspection can be seen.
  const canInspect = role === "warehouse" && (view.status === "Approved" || view.status === "Received");

  return (
    <>
      <p>
        <Link href="/staff">← Back to the queue</Link>
      </p>
      <PageHead title={`Return ${view.id}`} />
      <p>
        <StatusBadge status={view.status} />
        {view.isSpecialCase && <SpecialLabel />}
        <span className="text-gray ml-2">
          {view.customerName}, order {view.orderId} placed {formatDate(view.orderDate)}. Wants: {view.outcome}.
        </span>
      </p>

      <Panel title="Items">
        <ul className="list-style-none">
          {view.lines.map((line) => (
            <li key={line.id} className="Box-row">
              {line.quantity} × {line.product}
              {line.inspection && <strong> ({line.inspection})</strong>}
            </li>
          ))}
        </ul>
        <div className="Box-footer">
          Reason: {view.reasonLabel}. {view.reason}
        </div>
      </Panel>
      {view.customerExplanation && (
        <p className="flash flash-warn warning mb-3">Customer explains: {view.customerExplanation}</p>
      )}

      <Panel title="Next step">
        <div className="Box-body">
          {next.length === 0 && !canInspect && <p className="mb-0">Nothing for your role to do at this status.</p>}
          {/* kept mounted so the success message stays after the buttons change */}
          <StatusForm id={view.id} next={next} needsReason={view.isSpecialCase && (role === "support" || role === "admin")} />
          {canInspect && <InspectionForm id={view.id} lines={view.lines} />}
        </div>
      </Panel>

      {view.decisions.length > 0 && (
        <Panel title="Special case decisions">
          <ul className="list-style-none">
            {view.decisions.map((d) => (
              <li key={d.id} className="Box-row">
                <strong>{d.decision}</strong> by {d.decidedBy}, {formatDateTime(d.createdAt)}: {d.reason}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Internal notes">
        <div className="Box-body">
          <p className="text-gray">Customers never see these.</p>
          {view.notes.length === 0 && <p>No notes yet.</p>}
          {view.notes.map((note) => (
            <div key={note.id} className="Box mb-2">
              <div className="Box-header py-2 text-gray text-small">
                <strong className="text-gray-dark">{note.author}</strong> commented on {formatDateTime(note.createdAt)}
              </div>
              <div className="Box-body py-2">{note.text}</div>
            </div>
          ))}
          {role === "support" && <NoteForm id={view.id} />}
        </div>
      </Panel>

      <h2 className="f4 text-normal mt-4">History</h2>
      <ol className="list-style-none">
        {view.history.map((step) => (
          <li key={step.id} className="TimelineItem">
            <div className="TimelineItem-badge" aria-hidden="true">
              •
            </div>
            <div className="TimelineItem-body">
              <strong>{step.changedBy}</strong> <StatusBadge status={step.to} />{" "}
              <span className="text-gray ml-2">{formatDateTime(step.changedAt)}</span>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
