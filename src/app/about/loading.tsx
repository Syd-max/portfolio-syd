export default function AboutLoading() {
  return (
    <main
      id="main"
      className="about-book-page"
      role="status"
      aria-label="Loading About book"
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '88px 24px 78px',
        background: 'var(--bg)',
      }}
    >
      <div
        style={{
          width: 'min(77vw, 950px)',
          height: 'min(65dvh, 590px)',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 3,
          padding: 8,
          borderRadius: 8,
          border: '1px solid var(--line)',
          background: 'var(--panel)',
        }}
      >
        <div
          className="skeleton-block"
          style={{ width: '100%', height: '100%', borderRadius: '4px 0 0 4px' }}
        />
        <div
          style={{
            padding: '32px 38px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            borderRadius: '0 4px 4px 0',
            background: 'color-mix(in srgb, var(--panel) 92%, var(--text) 8%)',
          }}
        >
          <div className="skeleton-block" style={{ width: 90, height: 10 }} />
          <div className="skeleton-block" style={{ width: 150, height: 30, marginBottom: 8 }} />
          {Array.from({ length: 8 }, (_, idx) => (
            <div
              key={idx}
              className="skeleton-block"
              style={{ width: `${idx > 5 ? 78 : 92}%`, height: 18 }}
            />
          ))}
        </div>
      </div>
      <div
        className="skeleton-block"
        style={{
          position: 'fixed',
          bottom: 22,
          width: 234,
          height: 44,
          borderRadius: 999,
        }}
      />
    </main>
  );
}
