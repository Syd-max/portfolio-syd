'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Arrow } from './icons';
import styles from './contact-ticket.module.css';

export function ContactTicket({ email }: { email: string }) {
  const id = useId().replaceAll(':', '');
  const [progress, setProgress] = useState(0);
  const [fromTop, setFromTop] = useState(true);
  const [detached, setDetached] = useState(false);
  const [size, setSize] = useState({ main: 380, stub: 140, height: 240 });
  const main = useRef<HTMLDivElement>(null);
  const stub = useRef<HTMLButtonElement>(null);
  const reveal = useRef<HTMLAnchorElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    distance: number;
    progress: number;
    fromTop: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    const measure = () => {
      if (!main.current || !stub.current) return;
      setSize({
        main: main.current.clientWidth,
        stub: stub.current.clientWidth,
        height: main.current.clientHeight,
      });
    };
    const resize = new ResizeObserver(measure);
    if (main.current) resize.observe(main.current);
    measure();
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (detached) reveal.current?.focus({ preventScroll: true });
  }, [detached]);

  function detach() {
    setProgress(1);
    setDetached(true);
  }

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (detached || !event.isPrimary || event.button !== 0 || drag.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const top = event.clientY - box.top < box.height * 0.6;
    setFromTop(top);
    suppressClick.current = false;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      distance: 0,
      progress: 0,
      fromTop: top,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const g = drag.current;
    if (!g || g.id !== event.pointerId) return;
    const dx = Math.max(0, event.clientX - g.x);
    const dy = event.clientY - g.y;
    const distance = Math.hypot(dx * 0.9, g.fromTop ? Math.max(0, dy) : Math.abs(dy));
    g.distance = Math.max(g.distance, Math.hypot(event.clientX - g.x, dy));
    g.progress = Math.min(1, distance / 118);
    setProgress(g.progress);
  }

  function end(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const g = drag.current;
    if (!g || g.id !== event.pointerId) return;
    drag.current = null;
    suppressClick.current = cancelled || g.distance > 6;
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (!cancelled && g.progress >= 0.85) detach();
    else setProgress(0);
  }

  const tornCount = Math.floor(progress * 10);
  const notch = (index: number) => {
    if (index === 0 || index === 10) return true;
    return (fromTop ? index - 1 : 9 - index) < tornCount;
  };
  const angle = (fromTop ? 26 : -20) * Math.pow(progress, 1.15);
  const pivot = fromTop ? 10 + progress * 85 : 90 - progress * 85;
  const stubStyle = {
    maskImage: `url(#${id}-stub)`,
    transformOrigin: `0 ${pivot}%`,
    transform: `translate(${progress * 12}px, ${progress * 9}px) rotate(${angle}deg)`,
    '--tear-angle': `${angle}deg`,
  } as CSSProperties;

  return (
    <div className={styles.stage}>
      <svg width="0" height="0" className={styles.maskDefinitions} aria-hidden="true">
        <defs>
          {(['main', 'stub'] as const).map((side) => (
            <mask
              key={side}
              id={`${id}-${side}`}
              maskUnits="objectBoundingBox"
              maskContentUnits="objectBoundingBox"
              x="0"
              y="0"
              width="1"
              height="1"
            >
              <rect width="1" height="1" fill="white" />
              {Array.from({ length: 11 }, (_, index) => (
                <ellipse
                  key={index}
                  cx={side === 'main' ? 1 : 0}
                  cy={index / 10}
                  rx={
                    notch(index)
                      ? (index === 0 || index === 10 ? 8 : 4.5) / Math.max(1, size[side])
                      : 0
                  }
                  ry={
                    notch(index)
                      ? (index === 0 || index === 10 ? 8 : 4.5) / Math.max(1, size.height)
                      : 0
                  }
                  fill="black"
                />
              ))}
            </mask>
          ))}
        </defs>
      </svg>
      <div className={styles.assembly} data-detached={detached}>
        <div ref={main} className={styles.main} style={{ maskImage: `url(#${id}-main)` }}>
          <span className={styles.label}>Project pass</span>
          <div className={styles.route}>
            <span>Idea</span>
            <Arrow />
            <span>Build</span>
          </div>
          <dl className={styles.details}>
            <div>
              <dt>With</dt>
              <dd>Syad</dd>
            </div>
            <div>
              <dt>From</dt>
              <dd>Indonesia</dd>
            </div>
          </dl>
          <a className={styles.email} href={`mailto:${email}`}>
            {email}
            <Arrow diagonal />
          </a>
        </div>
        <div className={styles.stubSlot}>
          {detached && (
            <a ref={reveal} className={styles.revealed} href={`mailto:${email}`}>
              <Arrow diagonal />
              <span>
                Send an
                <br />
                email.
              </span>
            </a>
          )}
          <button
            ref={stub}
            type="button"
            className={styles.stub}
            style={stubStyle}
            data-detached={detached}
            data-dragging={!!drag.current}
            disabled={detached}
            aria-label="Tear off Syad’s contact ticket"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={(event) => end(event)}
            onPointerCancel={(event) => end(event, true)}
            onLostPointerCapture={(event) => end(event, true)}
            onClick={(event) => {
              if (event.detail === 0 || !suppressClick.current) detach();
              suppressClick.current = false;
            }}
          >
            <span className={styles.label}>Next step</span>
            <strong>
              Say
              <br />
              hello.
            </strong>
            <span className={styles.stubBottom}>
              <svg viewBox="0 0 88 30" className={styles.barcode} aria-hidden="true">
                {[0, 5, 9, 15, 19, 23, 30, 34, 39, 43, 49, 53, 58, 62, 69, 73, 78, 83, 87].map(
                  (x, i) => (
                    <rect
                      key={x}
                      x={x}
                      y="0"
                      width={[2, 1, 3, 1.5][i % 4]}
                      height="30"
                      fill="currentColor"
                    />
                  ),
                )}
              </svg>
              <span>Syd-Max</span>
            </span>
          </button>
        </div>
        <div className={styles.seam} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} style={{ top: `${(i + 1) * 10}%`, opacity: notch(i + 1) ? 0 : 1 }} />
          ))}
        </div>
      </div>
      <div className={styles.ticketActions}>
        <p role="status">
          {detached
            ? 'A good place to start: say hello.'
            : 'Pull the right edge, or press it, to tear.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setDetached(false);
            setProgress(0);
            requestAnimationFrame(() => stub.current?.focus({ preventScroll: true }));
          }}
          style={{ visibility: detached ? 'visible' : 'hidden' }}
        >
          Reset ticket <span aria-hidden="true">↺</span>
        </button>
      </div>
    </div>
  );
}
