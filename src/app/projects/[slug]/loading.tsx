export default function ProjectDetailLoading() {
  return (
    <main
      id="main"
      className="inner-page detail-page skeleton-page"
      role="status"
      aria-label="Loading project details"
    >
      <div className="skeleton-block" style={{ width: 130, height: 16 }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="skeleton-block" style={{ width: 140, height: 12 }} />
        <div
          className="skeleton-block"
          style={{ width: 'min(80%, 620px)', height: 'clamp(42px, 6vw, 84px)' }}
        />
        <div className="skeleton-block" style={{ width: 'min(70%, 520px)', height: 18 }} />
      </div>
      <div className="skeleton-block" style={{ width: '100%', height: 'clamp(280px, 46vh, 500px)' }} />
      <div className="skeleton-row">
        <div className="skeleton-block" style={{ width: 180, height: 28 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="skeleton-block" style={{ width: '100%', height: 16 }} />
          <div className="skeleton-block" style={{ width: '92%', height: 16 }} />
          <div className="skeleton-block" style={{ width: '74%', height: 16 }} />
          <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
            <div className="skeleton-block" style={{ width: 78, height: 30, borderRadius: 999 }} />
            <div className="skeleton-block" style={{ width: 92, height: 30, borderRadius: 999 }} />
            <div className="skeleton-block" style={{ width: 84, height: 30, borderRadius: 999 }} />
          </div>
        </div>
      </div>
    </main>
  );
}
