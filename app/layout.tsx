import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import NavLink from "./_components/NavLink";
import { signOut } from "./actions";
import "../vendor/bootstrap/bootstrap.min.css";
import "../vendor/adminlte/AdminLTE.min.css";
import "../vendor/adminlte/skin-blue.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Olive & Order", template: "%s | Olive & Order" },
  description: "Ask to return items from your order and follow the request.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  const role = viewer?.kind === "user" ? viewer.user.role : null;

  return (
    <html lang="en">
      <body className={`skin-blue ${viewer ? "" : "no-sidebar"}`}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="wrapper">
          <header className="main-header">
            <Link href="/" className="logo">
              <b>Olive</b> &amp; Order
            </Link>
            <nav className="navbar navbar-static-top" aria-label="Account">
              <div className="navbar-custom-menu">
                {viewer ? (
                  <form action={signOut} className="form-inline">
                    <span className="navbar-text pull-left">
                      {viewer.kind === "user" ? `${viewer.user.name} (${viewer.user.role})` : `Order ${viewer.orderId}`}
                    </span>
                    <button type="submit" className="btn btn-default btn-sm btn-flat btn-signout">
                      Sign out
                    </button>
                  </form>
                ) : (
                  <ul className="nav navbar-nav">
                    <li>
                      <Link href="/">Log in</Link>
                    </li>
                  </ul>
                )}
              </div>
            </nav>
          </header>

          {viewer && (
            <aside className="main-sidebar">
              <section className="sidebar">
                <nav aria-label="Main">
                  <ul className="sidebar-menu">
                    <li className="header">MENU</li>
                    {role === "customer" && <NavLink href="/orders">My orders</NavLink>}
                    {viewer.kind === "guest" && <NavLink href={`/orders/${viewer.orderId}`}>My order</NavLink>}
                    {role && role !== "customer" && (
                      <>
                        <NavLink href="/staff" exact>
                          Return queue
                        </NavLink>
                        {(role === "support" || role === "admin") && <NavLink href="/staff/report">Reasons report</NavLink>}
                        {role === "admin" && <NavLink href="/admin/people">People</NavLink>}
                        {role === "admin" && <NavLink href="/admin/settings">Settings</NavLink>}
                      </>
                    )}
                  </ul>
                </nav>
              </section>
            </aside>
          )}

          <main id="main" className="content-wrapper">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
