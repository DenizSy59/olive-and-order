import Link from "next/link";
import LookupForm from "./LookupForm";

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
