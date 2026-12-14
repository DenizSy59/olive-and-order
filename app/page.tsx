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
    <div className="mx-auto" style={{ maxWidth: 340 }}>
      <h1 className="f3 text-normal text-center mb-3">Return items from your order</h1>
      <div className="Box bg-gray p-3 mb-3">
        <p>Enter your order number and the lookup code from your order.</p>
        <LookupForm />
      </div>
      <p className="Box p-3 text-center">
        Have an account? <Link href="/login">Log in to see your orders</Link>.
      </p>
    </div>
  );
}
