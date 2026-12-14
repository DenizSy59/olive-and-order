import Link from "next/link";
import type { AppError } from "@/lib/errors";
import type { ReturnStatus } from "@/lib/domain/types";

const LABEL_COLOURS: Record<ReturnStatus, string> = {
  Requested: "label-warning",
  Approved: "label-success",
  Rejected: "label-danger",
  Escalated: "label-danger",
  Received: "label-info",
  Inspected: "label-primary",
  Closed: "label-default",
};

export function StatusBadge({ status }: { status: ReturnStatus }) {
  return <span className={`label ${LABEL_COLOURS[status]}`}>{status}</span>;
}

export function SpecialLabel() {
  return (
    <span className="label label-warning" style={{ marginLeft: 6 }}>
      Special case
    </span>
  );
}

/** AdminLTE's page heading above the white boxes. */
export function Page({ title, subtitle, children }: { title: string; subtitle?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <section className="content-header">
        <h1>
          {title} {subtitle && <small>{subtitle}</small>}
        </h1>
      </section>
      <section className="content">{children}</section>
    </>
  );
}

export function Panel({ title, colour = "box-primary", children }: { title: React.ReactNode; colour?: string; children: React.ReactNode }) {
  return (
    <div className={`box ${colour}`}>
      <div className="box-header with-border">
        <h2 className="box-title">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function Problem({ problem }: { problem: AppError }) {
  return (
    <Page title={problem.status === 403 ? "Not allowed" : "Something is not right"}>
      <div className="alert alert-danger" role="alert">
        {problem.message}
      </div>
      <Link href="/">Go to the start page</Link>
    </Page>
  );
}
