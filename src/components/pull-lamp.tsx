'use client';

import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import { usePathname } from 'next/navigation';
import styles from './pull-lamp.module.css';

export function PullLamp() {
  const [lit, setLit] = useState(false);
  const pathname = usePathname();
  const id = useId().replaceAll(':', '');
  const shell = useRef<HTMLDivElement>(null);
  const rope = useRef<SVGPathElement>(null);
  const ropeShade = useRef<SVGPathElement>(null);
  const pendant = useRef<SVGGElement>(null);
  const knot = useRef<SVGGElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const position = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const gesture = useRef<{ id: number; x: number; y: number; distance: number } | null>(null);

  useEffect(() => {
    setLit(document.documentElement.dataset.theme === 'day');
    const sync = (event: StorageEvent) => {
      if (event.key === 'syad-theme') applyTheme(event.newValue === 'day');
    };
    window.addEventListener('storage', sync);
    return () => {
      cancelAnimationFrame(frame.current);
      window.removeEventListener('storage', sync);
    };
  }, []);

  function applyTheme(on: boolean) {
    document.documentElement.dataset.theme = on ? 'day' : 'night';
    setLit(on);
  }

  function toggle() {
    const on = document.documentElement.dataset.theme !== 'day';
    applyTheme(on);
    try {
      localStorage.setItem('syad-theme', on ? 'day' : 'night');
    } catch {
      // The switch still works when browser storage is unavailable.
    }
  }

  function paint() {
    const { x, y } = position.current;
    const d = `M50 10 Q${50 + x * 0.2} ${105 + y * 0.35} ${50 + x} ${202 + y}`;
    rope.current?.setAttribute('d', d);
    ropeShade.current?.setAttribute('d', d);
    pendant.current?.setAttribute('transform', `translate(${x} ${y}) rotate(${x * -0.18} 50 202)`);
    knot.current?.setAttribute('transform', `translate(${x * 0.6} ${y * 0.6})`);
    if (handle.current) handle.current.style.transform = `translate(${x}px, ${y}px)`;
    if (caption.current) caption.current.style.transform = `translateY(${y}px)`;
  }

  function release() {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      position.current = { x: 0, y: 0, vx: 0, vy: 0 };
      paint();
      return;
    }
    let previous = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.025);
      previous = now;
      const p = position.current;
      p.vx += (-210 * p.x - 13 * p.vx) * dt;
      p.vy += (-210 * p.y - 13 * p.vy) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      paint();
      if (Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.vx) + Math.abs(p.vy) > 0.15) {
        frame.current = requestAnimationFrame(tick);
      } else {
        position.current = { x: 0, y: 0, vx: 0, vy: 0 };
        paint();
        frame.current = 0;
      }
    };
    frame.current = requestAnimationFrame(tick);
  }

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return;
    cancelAnimationFrame(frame.current);
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0 };
    position.current.vx = position.current.vy = 0;
    shell.current?.setAttribute('data-pulling', 'true');
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    const scale = (shell.current?.getBoundingClientRect().width || 100) / 100;
    const dx = (event.clientX - g.x) / scale;
    const dy = (event.clientY - g.y) / scale;
    g.distance = Math.max(g.distance, Math.hypot(dx, dy));
    position.current.x = Math.max(-32, Math.min(32, dx * 0.4));
    position.current.y = Math.max(0, 100 * (1 - Math.exp(-Math.max(0, dy) / 125)));
    paint();
  }

  function end(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    const activate = !cancelled && (position.current.y >= 28 || g.distance < 6);
    gesture.current = null;
    shell.current?.removeAttribute('data-pulling');
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    if (activate) toggle();
    release();
  }

  return (
    <div
      ref={shell}
      className={`${styles.lamp} ${pathname === '/' ? '' : styles.compact}`}
      data-lit={lit}
    >
      <svg className={styles.art} viewBox="0 0 100 280" fill="none" aria-hidden="true">
        <defs>
          <linearGradient
            id={`${id}-rope`}
            x1="46"
            y1="0"
            x2="54"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#715131" />
            <stop offset=".42" stopColor="#d6b988" />
            <stop offset=".7" stopColor="#b89561" />
            <stop offset="1" stopColor="#684a2d" />
          </linearGradient>
          <pattern id={`${id}-braid`} width="8" height="9" patternUnits="userSpaceOnUse">
            <path d="M-2 8 8 1M3 12 13 5" stroke="#4c321d" strokeWidth="1.1" opacity=".48" />
            <path d="M-2 6 8-1M3 10 13 3" stroke="#f7e1ae" strokeWidth=".8" opacity=".68" />
          </pattern>
          <linearGradient
            id={`${id}-brass`}
            x1="38"
            y1="0"
            x2="62"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#604526" />
            <stop offset=".35" stopColor="#dfbe7b" />
            <stop offset=".65" stopColor="#b99050" />
            <stop offset="1" stopColor="#4e371f" />
          </linearGradient>
          <radialGradient id={`${id}-glass`} cx=".4" cy=".58" r=".7">
            <stop className={styles.glassCore} />
            <stop offset="1" className={styles.glassEdge} />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="7" rx="14" ry="4.5" fill="#282522" stroke="#87755c" strokeWidth=".8" />
        <path d="M47 9V17Q50 22 53 17V9" stroke="#99826a" strokeWidth="2" />
        <path
          ref={ropeShade}
          d="M50 10Q50 105 50 202"
          stroke={`url(#${id}-rope)`}
          strokeWidth="6.5"
        />
        <path ref={rope} d="M50 10Q50 105 50 202" stroke={`url(#${id}-braid)`} strokeWidth="6.5" />
        <g ref={knot} strokeLinecap="round">
          <path
            d="M49 147C35 133 38 126 44 132L56 147M44 149 57 144M44 144 57 149"
            stroke="#65472b"
            strokeWidth="6"
          />
          <path
            d="M49 145C36 132 39 127 44 133L55 147M44 148 56 145M44 144 56 148"
            stroke="#c5a371"
            strokeWidth="3.4"
          />
        </g>
        <g ref={pendant}>
          <ellipse className={styles.halo} cx="50" cy="237" rx="38" ry="39" fill="#ffb932" />
          <path
            d="M43 211C42 221 33 226 33 239C33 262 67 262 67 239C67 226 58 221 57 211Z"
            fill={`url(#${id}-glass)`}
            stroke="#d2b681"
            strokeOpacity=".65"
          />
          <path
            d="M39 238C37 247 43 252 47 253"
            stroke="#fff4d1"
            strokeOpacity=".55"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M44 213 46 242M56 213 54 242" stroke="#aa9471" strokeWidth=".8" />
          <path
            className={styles.filament}
            d="M46 242 48 233 50 242 52 233 54 242"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M41 201H59V215Q50 219 41 215Z"
            fill={`url(#${id}-brass)`}
            stroke="#604c31"
            strokeWidth=".6"
          />
          <path d="m42 204 16-1m-16 5 16-1m-16 5 16-1" stroke="#4e3b21" strokeWidth="1.2" />
        </g>
      </svg>
      <button
        ref={handle}
        type="button"
        role="switch"
        aria-checked={lit}
        aria-label="Day mode. Pull the lamp cord or press to switch"
        className={styles.handle}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={(event) => end(event)}
        onPointerCancel={(event) => end(event, true)}
        onLostPointerCapture={(event) => end(event, true)}
        onClick={(event) => {
          if (event.detail === 0) {
            toggle();
            position.current.y = 34;
            release();
          }
        }}
      />
      <span ref={caption} className={styles.caption} aria-hidden="true">
        <span>
          <i />
          {lit ? 'Lights on' : 'Lights off'}
        </span>
        <small>Pull for {lit ? 'night' : 'day'}</small>
      </span>
    </div>
  );
}
