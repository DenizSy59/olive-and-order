import type { Metadata } from "next";
import Link from "next/link";
import LookupForm from "./LookupForm";

export const metadata: Metadata = {
  title: "Return items from your order | Olive & Order",
  description: "Open your order with its lookup code and ask to return items.",
  alternates: { canonical: "https://olive-and-order.example/" },
};

export default function HomePage() {
  return (
    <div className="login-box">
      <div className="login-logo">
        <h1 className="h3">Return items from your order</h1>
      </div>
      <div className="login-box-body">
        <p className="login-box-msg">Enter your order number and the lookup code from your order.</p>
        <LookupForm />
      </div>
      <p className="text-center">
        Have an account? <Link href="/login">Log in to see your orders</Link>.
      </p>
    </div>
  );
}
