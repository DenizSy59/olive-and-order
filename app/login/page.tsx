import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="card narrow">
      <h1>Log in</h1>
      <p>For customers with an account and for staff.</p>
      <LoginForm />
    </div>
  );
}
