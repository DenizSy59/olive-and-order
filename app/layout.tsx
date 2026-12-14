import type { Metadata } from "next";
import Link from "next/link";
import { getViewer } from "@/lib/auth/session";
import { signOut } from "./actions";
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
        <header>
          <Link href="/" className="brand">
            Olive &amp; Order
          </Link>
          <nav aria-label="Main">
            {role === "customer" && <Link href="/orders">My orders</Link>}
            {viewer?.kind === "guest" && <Link href={`/orders/${viewer.orderId}`}>My order</Link>}
            {role && role !== "customer" && <Link href="/staff">Return queue</Link>}
            {(role === "support" || role === "admin") && <Link href="/staff/report">Reasons report</Link>}
            {role === "admin" && <Link href="/admin/settings">Settings</Link>}
            {!viewer && <Link href="/login">Log in</Link>}
          </nav>
          {viewer && (
            <form action={signOut} className="who">
              <span>{viewer.kind === "user" ? `${viewer.user.name} (${viewer.user.role})` : `Order ${viewer.orderId}`}</span>
              <button type="submit" className="secondary">
                Sign out
              </button>
            </form>
          )}
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
