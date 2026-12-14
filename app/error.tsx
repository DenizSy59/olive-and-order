"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="content" role="alert">
      <h1>We could not load this page</h1>
      <p>Check that the database is running, then try again.</p>
      <button className="btn btn-primary" onClick={reset}>Try again</button>
    </div>
  );
}
