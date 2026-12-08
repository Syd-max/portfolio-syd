export default function Loading() {
  return (
    <main id="main" className="inner-page skeleton-page" role="status" aria-label="Loading page">
      <div className="skeleton-block" style={{ width: 160, height: 14 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="skeleton-block" style={{ width: '58%', height: 'clamp(42px, 6vw, 76px)' }} />
        <div className="skeleton-block" style={{ width: '40%', height: 'clamp(42px, 6vw, 76px)' }} />
      </div>
      <div className="skeleton-row">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="skeleton-block" style={{ width: '85%', height: 14 }} />
          <div className="skeleton-block" style={{ width: '70%', height: 14 }} />
        </div>
        <div className="skeleton-block" style={{ width: '100%', height: 240 }} />
      </div>
    </main>
  );
}
