import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { IdSchema } from "@/lib/schemas";
import { formatDate } from "@/lib/domain/eligibility";
import { nextStatuses } from "@/lib/domain/status";
import { getStaffView } from "@/lib/services/returns";
import { Problem, StatusBadge } from "../../../_components/ui";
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
      <div className="card">
        <h1>Return {view.id}</h1>
        <p>
          <StatusBadge status={view.status} />
          {view.isSpecialCase && <span className="badge badge-escalated">Special case</span>}
        </p>
        <p>
          {view.customerName}, order {view.orderId} placed {formatDate(view.orderDate)}. Wants: {view.outcome}.
        </p>
        <p>
          Reason: {view.reasonLabel}. {view.reason}
        </p>
        {view.customerExplanation && <p className="warning">Customer explains: {view.customerExplanation}</p>}
        <h2>Items</h2>
        <ul>
          {view.lines.map((line) => (
            <li key={line.id}>
              {line.quantity} × {line.product}
              {line.inspection && <strong> ({line.inspection})</strong>}
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h2>Next step</h2>
        {next.length === 0 && !canInspect && <p>Nothing for your role to do at this status.</p>}
        {/* kept mounted so the success message stays after the buttons change */}
        <StatusForm id={view.id} next={next} needsReason={view.isSpecialCase && (role === "support" || role === "admin")} />
        {canInspect && <InspectionForm id={view.id} lines={view.lines} />}
      </div>

      {view.decisions.length > 0 && (
        <div className="card">
          <h2>Special case decisions</h2>
          <ul>
            {view.decisions.map((d) => (
              <li key={d.id}>
                <strong>{d.decision}</strong> by {d.decidedBy}, {formatDateTime(d.createdAt)}: {d.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <h2>Internal notes</h2>
        <p className="muted">Customers never see these.</p>
        {view.notes.length === 0 ? (
          <p>No notes yet.</p>
        ) : (
          <ul>
            {view.notes.map((note) => (
              <li key={note.id}>
                {note.text}{" "}
                <span className="muted">
                  ({note.author}, {formatDateTime(note.createdAt)})
                </span>
              </li>
            ))}
          </ul>
        )}
        {role === "support" && <NoteForm id={view.id} />}
      </div>

      <div className="card">
        <h2>History</h2>
        <ol className="timeline">
          {view.history.map((step) => (
            <li key={step.id}>
              <StatusBadge status={step.to} />{" "}
              <span className="muted">
                {step.changedBy}, {formatDateTime(step.changedAt)}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
