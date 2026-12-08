export default function AdminLoading() {
  return (
    <main
      id="main"
      className="inner-page admin-page skeleton-page"
      role="status"
      aria-label="Loading admin dashboard"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="skeleton-block" style={{ width: 180, height: 20 }} />
        <div className="skeleton-block" style={{ width: 140, height: 36, borderRadius: 999 }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="skeleton-block" style={{ width: 150, height: 12 }} />
          <div className="skeleton-block" style={{ width: 240, height: 48 }} />
        </div>
        <div className="skeleton-block" style={{ width: 140, height: 44, borderRadius: 999 }} />
      </div>
      <div className="skeleton-cols-4">
        {Array.from({ length: 4 }, (_, idx) => (
          <div
            key={idx}
            style={{
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              borderLeft: idx > 0 ? '1px solid var(--line)' : undefined,
            }}
          >
            <div className="skeleton-block" style={{ width: 90, height: 12 }} />
            <div className="skeleton-block" style={{ width: 50, height: 36 }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {Array.from({ length: 4 }, (_, idx) => (
          <div
            key={idx}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 90px 80px 24px',
              alignItems: 'center',
              gap: 16,
              padding: '18px 0',
              borderTop: '1px solid var(--line)',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="skeleton-block" style={{ width: '42%', height: 20 }} />
              <div className="skeleton-block" style={{ width: '24%', height: 12 }} />
            </div>
            <div className="skeleton-block" style={{ width: 72, height: 24, borderRadius: 999 }} />
            <div className="skeleton-block" style={{ width: 56, height: 12 }} />
            <div className="skeleton-block" style={{ width: 18, height: 18 }} />
          </div>
        ))}
      </div>
    </main>
  );
}
