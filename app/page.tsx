import type { Metadata } from "next";
import Link from "next/link";
import LoginForm from "./login/LoginForm";

export const metadata: Metadata = {
  title: "Log in | Olive & Order",
  description: "Log in, or search your order with its lookup code and ask to return items.",
  alternates: { canonical: "https://olive-and-order.example/" },
};

export default function HomePage() {
  return (
    <div className="login-box">
      <div className="login-logo">
        <h1 className="h3">Log in to Olive &amp; Order</h1>
      </div>
      <div className="login-box-body">
        <p className="login-box-msg">For customers with an account and for staff.</p>
        <LoginForm />
        <p className="text-center login-links">
          <Link href="/forgot-password">Forgot your password?</Link>
          <br />
          <Link href="/find-order">Search my order</Link>
        </p>
      </div>
    </div>
  );
}
