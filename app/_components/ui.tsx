import type { AppError } from "@/lib/errors";
import type { ReturnStatus } from "@/lib/domain/types";

export function StatusBadge({ status }: { status: ReturnStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;
}

export function Problem({ problem }: { problem: AppError }) {
  return (
    <div className="card">
      <h1>{problem.status === 403 ? "Not allowed" : "Something is not right"}</h1>
      <p role="alert">{problem.message}</p>
    </div>
  );
}
