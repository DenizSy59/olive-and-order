import type { Metadata } from "next";
import Link from "next/link";
import LookupForm from "../LookupForm";

export const metadata: Metadata = {
  title: "Search my order",
  description: "Open your order with its lookup code and ask to return items.",
};

export default function FindOrderPage() {
  return (
    <div className="login-box">
      <div className="login-logo">
        <h1 className="h3">Search my order</h1>
      </div>
      <div className="login-box-body">
        <p className="login-box-msg">Enter your order number and the lookup code from your order.</p>
        <LookupForm />
      </div>
      <p className="text-center">
        Have an account? <Link href="/">Log in to see your orders</Link>.
      </p>
    </div>
  );
}
