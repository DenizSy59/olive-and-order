import type { Metadata } from "next";
import { getViewer } from "@/lib/auth/session";
import { reasonReport } from "@/lib/services/returns";
import { Problem } from "../../_components/ui";
import { load } from "../../_lib/load";

export const metadata: Metadata = { title: "Reasons report" };

export default async function ReportPage() {
  const viewer = await getViewer();
  const { data: report, problem } = await load(() => reasonReport(viewer));
  if (problem) return <Problem problem={problem} />;
  const most = Math.max(1, ...report.rows.map((row) => row.total));

  return (
    <div className="card">
      <h1>Return reasons, {report.month}</h1>
      {report.rows.length === 0 ? (
        <p>No return requests this month.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Reason</th>
              <th scope="col">Requests</th>
            </tr>
          </thead>
          <tbody>
            {report.rows.map((row) => (
              <tr key={row.category}>
                <th scope="row">{row.label}</th>
                <td>
                  <span className="bar" style={{ width: `${(row.total / most) * 12}rem` }} aria-hidden="true" />
                  {row.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
