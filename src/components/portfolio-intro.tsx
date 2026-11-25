'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import styles from './portfolio-intro.module.css';

const keycaps = [
  {
    logo: 'power-bi',
    label: 'Power BI',
    theme: 'amber',
    x: -330,
    y: -215,
    mobileX: -1.5,
    mobileY: -175,
    rz: -22,
    rx: 18,
    ry: -18,
  },
  {
    logo: 'react',
    label: 'React',
    theme: 'cyan',
    x: 0,
    y: -255,
    mobileX: -0.5,
    mobileY: -205,
    rz: 12,
    rx: 16,
    ry: 14,
  },
  {
    logo: 'html5',
    label: 'HTML5',
    theme: 'coral',
    x: 330,
    y: -215,
    mobileX: 0.5,
    mobileY: -205,
    rz: -16,
    rx: -16,
    ry: 18,
  },
  {
    logo: 'css',
    label: 'CSS',
    theme: 'indigo',
    x: 470,
    y: 0,
    mobileX: 1.5,
    mobileY: -175,
    rz: 20,
    rx: 14,
    ry: 20,
  },
  {
    logo: 'github',
    label: 'GitHub',
    theme: 'slate',
    x: -470,
    y: 0,
    mobileX: -1.5,
    mobileY: 175,
    rz: -16,
    rx: 16,
    ry: -18,
  },
  {
    logo: 'figma',
    label: 'Figma',
    theme: 'cyan',
    x: -330,
    y: 215,
    mobileX: -0.5,
    mobileY: 205,
    rz: 16,
    rx: 22,
    ry: -16,
  },
  {
    logo: 'javascript',
    label: 'JavaScript',
    theme: 'yellow',
    x: 0,
    y: 255,
    mobileX: 0.5,
    mobileY: 205,
    rz: -10,
    rx: 18,
    ry: 12,
  },
  {
    logo: 'python',
    label: 'Python',
    theme: 'blue',
    x: 330,
    y: 215,
    mobileX: 1.5,
    mobileY: 175,
    rz: -24,
    rx: 20,
    ry: -20,
  },
];
const inkDrops = [
  { x: -45, y: -32, size: 10 },
  { x: 28, y: -52, size: 8 },
  { x: 64, y: -18, size: 12 },
  { x: -62, y: 26, size: 9 },
  { x: -18, y: 48, size: 14 },
  { x: 42, y: 38, size: 7 },
  { x: 12, y: -14, size: 9 },
  { x: -28, y: -68, size: 6 },
  { x: 78, y: 22, size: 8 },
];

export function PortfolioIntro({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // The root layout persists during navigation: only a fresh Home visit plays the intro.
  const [visible, setVisible] = useState(pathname === '/');
  const [playing, setPlaying] = useState(false);
  const introRef = useRef<HTMLDivElement>(null);
  const showIntro = visible && pathname === '/';

  useEffect(() => {
    if (!showIntro) {
      setVisible(false);
      return;
    }
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionPreference.matches) {
      setVisible(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    setPlaying(true);
    introRef.current?.focus({ preventScroll: true });

    // CSS finishes its curtain transition at 5.1s; this also guarantees DOM cleanup.
    const timer = window.setTimeout(() => setVisible(false), 5100);
    const reduceMotion = () => {
      if (motionPreference.matches) setVisible(false);
    };
    motionPreference.addEventListener('change', reduceMotion);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      motionPreference.removeEventListener('change', reduceMotion);
      if (previousFocus instanceof HTMLElement && previousFocus !== document.body) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [showIntro]);

  return (
    <>
      {showIntro && (
        <>
          <noscript>
            <style>{`.${styles.overlay}{display:none!important}`}</style>
          </noscript>
          <div
            ref={introRef}
            tabIndex={-1}
            className={`${styles.overlay} ${playing ? styles.playing : ''}`}
            role="dialog"
            data-lenis-prevent
            aria-modal="true"
            aria-label="Syad Portfolio introduction"
            onKeyDown={(event) => {
              if (event.key === 'Escape') setVisible(false);
              // Keep focus off the inert page until the intro finishes.
              if (event.key === 'Tab') {
                event.preventDefault();
                introRef.current?.focus();
              }
            }}
          >
            <p className="sr-only" role="status">
              Opening Syad’s portfolio.
            </p>
            <div className={styles.camera} aria-hidden="true">
              <div className={styles.dots} />
              <div className={styles.stylus}>
                <div className={styles.pen} />
              </div>
              <div className={styles.ink}>
                {inkDrops.map((drop, index) => (
                  <span
                    key={index}
                    className={styles.drop}
                    style={
                      {
                        width: drop.size,
                        height: drop.size * 0.78,
                        '--ink-x': `${drop.x}px`,
                        '--ink-y': `${drop.y}px`,
                        '--ink-rotation': `${index * 35}deg`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
              <div className={styles.keycaps}>
                {keycaps.map((cap, index) => (
                  <div
                    key={cap.logo}
                    className={`${styles.keycap} ${styles[cap.theme]}`}
                    style={
                      {
                        '--cap-x': cap.x,
                        '--cap-y': cap.y,
                        '--cap-mobile-x': cap.mobileX,
                        '--cap-mobile-y': cap.mobileY,
                        '--cap-rz': `${cap.rz}deg`,
                        '--cap-rx': `${cap.rx}deg`,
                        '--cap-ry': `${cap.ry}deg`,
                        '--cap-delay': `${740 + index * 45}ms`,
                        '--float-delay': `${index * 150}ms`,
                      } as CSSProperties
                    }
                  >
                    <div className={styles.float}>
                      <div className={styles.base}>
                        <div className={styles.dish}>
                          {/* Local brand artwork keeps the intro independent of external CDNs. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className={styles.logo}
                            src={`/logos/${cap.logo}.svg`}
                            alt=""
                            width="36"
                            height="36"
                            loading="eager"
                            decoding="sync"
                          />
                          <span className={styles.capLabel}>{cap.label}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className={styles.lockup}>
                <div className={styles.year}>
                  {'2026'.split('').map((digit, index) => (
                    <span
                      key={index}
                      className={styles.digit}
                      style={{ '--digit-delay': `${1820 + index * 130}ms` } as CSSProperties}
                    >
                      {digit}
                    </span>
                  ))}
                </div>
                <div className={styles.wordmark}>
                  <span className={styles.sans}>
                    <span className={styles.prefix}>Syad</span>Port
                  </span>
                  <span className={styles.serif}>
                    fo<span className={styles.tallL}>l</span>io
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      <div inert={showIntro && playing}>{children}</div>
    </>
  );
}
