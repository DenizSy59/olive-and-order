import type { Metadata } from "next";
import { getViewer } from "@/lib/auth/session";
import { requireRole } from "@/lib/services/access";
import { getWindowDays } from "@/lib/services/settings";
import { Page, Panel, Problem } from "../../_components/ui";
import { load } from "../../_lib/load";
import WindowForm from "./WindowForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const viewer = await getViewer();
  const { data: days, problem } = await load(async () => {
    requireRole(viewer, "admin");
    return getWindowDays();
  });
  if (problem) return <Problem problem={problem} />;

  return (
    <Page title="Settings">
      <Panel title="Return window">
        <div className="box-body narrow-form">
          <p>Counted from the order date. The server checks it for every return.</p>
          <WindowForm days={days} />
        </div>
      </Panel>
    </Page>
  );
}
