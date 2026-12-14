import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto" style={{ maxWidth: 340 }}>
      <h1 className="f3 text-normal text-center mb-3">Log in to Olive &amp; Order</h1>
      <div className="Box bg-gray p-3 mb-3">
        <p>For customers with an account and for staff.</p>
        <LoginForm />
      </div>
    </div>
  );
}
