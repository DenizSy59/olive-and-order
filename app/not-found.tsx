import Link from "next/link";

export default function NotFound() {
  return (
    <div className="blankslate">
      <h1>Not found</h1>
      <p>That page, order or return request does not exist.</p>
      <Link href="/">Go to the start page</Link>
    </div>
  );
}
