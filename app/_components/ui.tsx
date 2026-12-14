import Link from "next/link";
import type { AppError } from "@/lib/errors";
import type { ReturnStatus } from "@/lib/domain/types";

const STATE_COLOURS: Record<ReturnStatus, string> = {
  Requested: "State--green",
  Approved: "State--green",
  Rejected: "State--red",
  Escalated: "State--red",
  Received: "",
  Inspected: "",
  Closed: "State--purple",
};

export function StatusBadge({ status }: { status: ReturnStatus }) {
  return <span className={`State State--small ${STATE_COLOURS[status]}`}>{status}</span>;
}

export function SpecialLabel() {
  return <span className="Label Label--orange ml-2">Special case</span>;
}

/** The "owner / repository" style title line with a rule under it. */
export function PageHead({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="Subhead">
      <h1 className="Subhead-heading">{title}</h1>
      {children && <div className="Subhead-actions">{children}</div>}
    </div>
  );
}

export function Panel({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="Box mb-3">
      <div className="Box-header">
        <h2 className="Box-title">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function Problem({ problem }: { problem: AppError }) {
  return (
    <div className="blankslate">
      <h1>{problem.status === 403 ? "Not allowed" : "Something is not right"}</h1>
      <p role="alert">{problem.message}</p>
      <Link href="/">Go to the start page</Link>
    </div>
  );
}
