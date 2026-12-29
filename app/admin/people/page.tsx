import type { Metadata } from "next";
import { getViewer } from "@/lib/auth/session";
import { listPeople } from "@/lib/services/people";
import { Page, Panel, Problem } from "../../_components/ui";
import { load } from "../../_lib/load";
import { AccountForm, AddPersonForm, PasswordForm, RoleForm } from "./forms";

export const metadata: Metadata = { title: "People" };

export default async function PeoplePage() {
  const viewer = await getViewer();
  const { data: people, problem } = await load(() => listPeople(viewer));
  if (problem) return <Problem problem={problem} />;
  const me = viewer?.kind === "user" ? viewer.user.id : undefined;

  return (
    <Page title="People">
      <Panel title={`${people.length} accounts`}>
        <div className="box-body table-responsive no-padding">
          <table className="table table-hover table-striped">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">New password</th>
                <th scope="col">Account</th>
              </tr>
            </thead>
            <tbody>
              {people.map((person) => (
                <tr key={person.id}>
                  <td>
                    {person.name}
                    {person.id === me && " (you)"}
                  </td>
                  <td>{person.email}</td>
                  <td>
                    {person.role === "customer" || person.id === me ? (
                      person.role
                    ) : (
                      <RoleForm id={person.id} name={person.name} role={person.role} />
                    )}
                  </td>
                  <td>{person.id !== me && <PasswordForm id={person.id} name={person.name} />}</td>
                  <td>
                    {person.id === me ? (
                      <span className="label label-success">On</span>
                    ) : (
                      <AccountForm id={person.id} name={person.name} active={person.active} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Add someone" colour="box-success">
        <div className="box-body narrow-form">
          <AddPersonForm />
        </div>
      </Panel>
    </Page>
  );
}
