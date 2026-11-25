'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="inner-page status-page">
      <p className="section-note">Connection interrupted</p>
      <h1>
        A small pause
        <br />
        in the signal.
      </h1>
      <p>This page couldn’t load. Please try again in a moment.</p>
      <button className="button button-primary" onClick={reset}>
        Try again ↗
      </button>
    </main>
  );
}
