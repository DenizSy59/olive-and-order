import type { Metadata } from "next";
import { getViewer } from "@/lib/auth/session";
import { reasonReport } from "@/lib/services/returns";
import { Page, Problem } from "../../_components/ui";
import { load } from "../../_lib/load";

export const metadata: Metadata = { title: "Reasons report" };

export default async function ReportPage() {
  const viewer = await getViewer();
  const { data: report, problem } = await load(() => reasonReport(viewer));
  if (problem) return <Problem problem={problem} />;
  const most = Math.max(1, ...report.rows.map((row) => row.total));

  return (
    <Page title="Return reasons" subtitle={report.month}>
      <div className="box box-primary">
        {report.rows.length === 0 ? (
          <div className="box-body">No return requests this month.</div>
        ) : (
          <div className="box-body table-responsive no-padding">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th scope="col">Reason</th>
                  <th scope="col" style={{ width: "50%" }}>
                    Share
                  </th>
                  <th scope="col">Requests</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row) => (
                  <tr key={row.category}>
                    <th scope="row">{row.label}</th>
                    <td>
                      <div className="progress progress-xs" aria-hidden="true">
                        <div className="progress-bar progress-bar-primary" style={{ width: `${(row.total / most) * 100}%` }} />
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-light-blue">{row.total}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Page>
  );
}
