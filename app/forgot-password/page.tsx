import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Forgot your password?" };

export default function ForgotPasswordPage() {
  return (
    <div className="login-box">
      <div className="login-logo">
        <h1 className="h3">Forgot your password?</h1>
      </div>
      <div className="login-box-body">
        <p>Ask the administrator of the shop to set a new password for you. This app sends no email.</p>
        <p>
          Only want to return something? <Link href="/find-order">Search my order</Link> with its lookup code instead.
        </p>
      </div>
      <p className="text-center">
        <Link href="/">Back to log in</Link>
      </p>
    </div>
  );
}
