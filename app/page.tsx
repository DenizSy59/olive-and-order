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
    <div className="card narrow">
      <h1>Return items from your order</h1>
      <p>Enter your order number and the lookup code from your order.</p>
      <LookupForm />
      <p className="muted">
        Have an account? <Link href="/login">Log in to see your orders</Link>.
      </p>
    </div>
  );
}
