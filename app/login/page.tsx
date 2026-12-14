import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="login-box">
      <div className="login-logo">
        <h1 className="h3">Log in to Olive &amp; Order</h1>
      </div>
      <div className="login-box-body">
        <p className="login-box-msg">For customers with an account and for staff.</p>
        <LoginForm />
      </div>
    </div>
  );
}
