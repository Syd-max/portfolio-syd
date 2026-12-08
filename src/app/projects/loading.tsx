export default function ProjectsLoading() {
  return (
    <main
      id="main"
      className="projects-showcase-page"
      role="status"
      aria-label="Loading projects showcase"
      style={{
        height: 'calc(100dvh - 104px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
        padding: '0 4vw',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1200,
          display: 'grid',
          gridTemplateColumns: '0.28fr 1fr 0.28fr',
          alignItems: 'center',
          gap: 'clamp(16px, 3vw, 40px)',
        }}
      >
        <div
          className="skeleton-block"
          style={{ width: '100%', height: 'min(36dvh, 280px)', opacity: 0.45 }}
        />
        <div
          className="skeleton-block"
          style={{ width: '100%', height: 'min(48dvh, 410px)', borderRadius: 10 }}
        />
        <div
          className="skeleton-block"
          style={{ width: '100%', height: 'min(36dvh, 280px)', opacity: 0.45 }}
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div className="skeleton-block" style={{ width: 'min(62vw, 420px)', height: 42 }} />
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div className="skeleton-block" style={{ width: 130, height: 14 }} />
          <div className="skeleton-block" style={{ width: 136, height: 38, borderRadius: 999 }} />
        </div>
      </div>
    </main>
  );
}
