export default function ContactLoading() {
  return (
    <main
      id="main"
      className="inner-page contact-page"
      role="status"
      aria-label="Loading Contact page"
    >
      <section
        style={{
          position: 'relative',
          width: '100%',
          height: 'clamp(500px, calc(100dvh - 118px), 780px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          paddingBottom: 22,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 'min(84vw, 760px)',
              height: 'min(44vh, 340px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'min(6vw, 48px)',
            }}
          >
            <div
              className="skeleton-block"
              style={{
                width: '44%',
                height: '86%',
                borderRadius: '999px',
                opacity: 0.55,
              }}
            />
            <div
              className="skeleton-block"
              style={{
                width: '44%',
                height: '86%',
                borderRadius: '999px',
                opacity: 0.55,
              }}
            />
            <div
              className="skeleton-block"
              style={{
                position: 'absolute',
                width: 'min(52vw, 380px)',
                height: 'clamp(46px, 8vw, 94px)',
                borderRadius: 12,
              }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="skeleton-block" style={{ width: 220, height: 14 }} />
          <div className="skeleton-block" style={{ width: 170, height: 14 }} />
        </div>
      </section>

      <div className="skeleton-row" style={{ marginTop: 28, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton-block" style={{ width: 220, height: 28, borderRadius: 999 }} />
          <div className="skeleton-block" style={{ width: '72%', height: 64 }} />
          <div className="skeleton-block" style={{ width: '85%', height: 14 }} />
          <div className="skeleton-block" style={{ width: '100%', height: 112, borderRadius: 14 }} />
        </div>
        <div className="skeleton-block" style={{ width: '100%', height: 260, borderRadius: 18 }} />
      </div>

      <div className="skeleton-cols-3" style={{ marginTop: 44, border: 0 }}>
        {Array.from({ length: 3 }, (_, idx) => (
          <div
            key={idx}
            className="skeleton-block"
            style={{ width: '100%', height: 126, borderRadius: 16 }}
          />
        ))}
      </div>
    </main>
  );
}
