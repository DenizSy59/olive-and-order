import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { signOut } from "./actions";
import "@primer/css/dist/primer.css";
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
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="Header">
          <div className="Header-item">
            <Link href="/" className="Header-link f4">
              Olive &amp; Order
            </Link>
          </div>
          <nav aria-label="Main" className="Header-item Header-item--full">
            {role === "customer" && (
              <Link href="/orders" className="Header-link mr-3">
                My orders
              </Link>
            )}
            {viewer?.kind === "guest" && (
              <Link href={`/orders/${viewer.orderId}`} className="Header-link mr-3">
                My order
              </Link>
            )}
            {role && role !== "customer" && (
              <Link href="/staff" className="Header-link mr-3">
                Return queue
              </Link>
            )}
            {(role === "support" || role === "admin") && (
              <Link href="/staff/report" className="Header-link mr-3">
                Reasons report
              </Link>
            )}
            {role === "admin" && (
              <Link href="/admin/settings" className="Header-link mr-3">
                Settings
              </Link>
            )}
          </nav>
          {!viewer && (
            <div className="Header-item mr-0">
              <Link href="/login" className="Header-link">
                Log in
              </Link>
            </div>
          )}
          {viewer && (
            <form action={signOut} className="Header-item mr-0">
              <span className="mr-3">
                {viewer.kind === "user" ? `${viewer.user.name} (${viewer.user.role})` : `Order ${viewer.orderId}`}
              </span>
              <button type="submit" className="btn btn-sm">
                Sign out
              </button>
            </form>
          )}
        </header>
        <main id="main" className="container-md px-3 py-4">
          {children}
        </main>
      </body>
    </html>
  );
}
