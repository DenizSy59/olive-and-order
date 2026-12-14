import type { Metadata } from "next";
import { getViewer } from "@/lib/auth/session";
import { reasonReport } from "@/lib/services/returns";
import { PageHead, Problem } from "../../_components/ui";
import { load } from "../../_lib/load";

export const metadata: Metadata = { title: "Reasons report" };

export default async function ReportPage() {
  const viewer = await getViewer();
  const { data: report, problem } = await load(() => reasonReport(viewer));
  if (problem) return <Problem problem={problem} />;
  const most = Math.max(1, ...report.rows.map((row) => row.total));

  return (
    <>
      <PageHead title={`Return reasons, ${report.month}`} />
      {report.rows.length === 0 ? (
        <div className="blankslate">
          <p>No return requests this month.</p>
        </div>
      ) : (
        <div className="Box">
          <table className="width-full">
            <thead className="Box-header">
              <tr>
                <th scope="col" className="p-3 text-left">
                  Reason
                </th>
                <th scope="col" className="p-3 text-left" colSpan={2}>
                  Requests
                </th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row) => (
                <tr key={row.category} className="border-top">
                  <th scope="row" className="px-3 py-2 text-left text-normal">
                    {row.label}
                  </th>
                  <td className="width-full">
                    <div className="bar" style={{ width: `${(row.total / most) * 100}%` }} aria-hidden="true" />
                  </td>
                  <td className="px-3">
                    <span className="Counter">{row.total}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
