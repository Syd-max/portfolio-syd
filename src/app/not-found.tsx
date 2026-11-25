import Link from 'next/link';
export default function NotFound() {
  return (
    <main id="main" className="inner-page status-page">
      <p className="section-note">404 / A little off orbit</p>
      <h1>
        This page is
        <br />
        uncharted space.
      </h1>
      <p>Let’s get you back to something real.</p>
      <Link className="button button-primary" href="/">
        Back to home ↗
      </Link>
    </main>
  );
}
