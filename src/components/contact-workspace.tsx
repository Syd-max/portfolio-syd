'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Arrow } from './icons';
import styles from './contact-workspace.module.css';

const TOPICS = ['Web build', 'Data', 'Internship', 'Say hello'] as const;
type Topic = (typeof TOPICS)[number];

function buildScallopedStickerPath(cx = 55, cy = 55, innerR = 44, ctrlR = 54.5, petals = 12): string {
  const step = (Math.PI * 2) / petals;
  const parts: string[] = [];
  for (let i = 0; i < petals; i++) {
    const a0 = i * step;
    const aMid = (i + 0.5) * step;
    const a1 = (i + 1) * step;
    const x0 = cx + Math.cos(a0) * innerR;
    const y0 = cy + Math.sin(a0) * innerR;
    const qx = cx + Math.cos(aMid) * ctrlR;
    const qy = cy + Math.sin(aMid) * ctrlR;
    const x1 = cx + Math.cos(a1) * innerR;
    const y1 = cy + Math.sin(a1) * innerR;
    if (i === 0) parts.push(`M ${x0.toFixed(2)} ${y0.toFixed(2)}`);
    parts.push(`Q ${qx.toFixed(2)} ${qy.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

const STICKER_PATH = buildScallopedStickerPath();

type PhysicsBody = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  ang: number;
  vang: number;
  xFrac: number;
  yOffset: number;
};

type Shockwave = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  tone: 'lime' | 'cobalt';
};

const INITIAL_SEEDS: ReadonlyArray<{ xFrac: number; yOffset: number; ang: number }> = [
  { xFrac: 0.30, yOffset: 18, ang: -0.04 },   // 0: Email capsule
  { xFrac: 0.72, yOffset: 24, ang: 0.05 },    // 1: Open mail pill
  { xFrac: 0.22, yOffset: 108, ang: 0.03 },   // 2: GitHub capsule
  { xFrac: 0.58, yOffset: 104, ang: -0.05 },  // 3: LinkedIn capsule
  { xFrac: 0.84, yOffset: 98, ang: 0.06 },    // 4: Topic 0
  { xFrac: 0.16, yOffset: 192, ang: -0.06 },  // 5: Topic 1
  { xFrac: 0.44, yOffset: 196, ang: 0.04 },   // 6: Topic 2
  { xFrac: 0.76, yOffset: 188, ang: -0.03 },  // 7: Topic 3
];

function readJakartaTime(): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());

  const hh = (parts.find((item) => item.type === 'hour')?.value ?? '00').padStart(2, '0');
  const mm = (parts.find((item) => item.type === 'minute')?.value ?? '00').padStart(2, '0');
  return `${hh}:${mm} WIB`;
}

export function ContactWorkspace({
  email,
  github,
  linkedin,
}: {
  email: string;
  github: string;
  linkedin: string;
}) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const topHudRef = useRef<HTMLDivElement>(null);
  const tokenRefs = useRef<(HTMLElement | null)[]>([]);

  const bodiesRef = useRef<PhysicsBody[]>(
    INITIAL_SEEDS.map((s) => ({
      x: 120,
      y: 120,
      vx: 0,
      vy: 0,
      w: 180,
      h: 52,
      ang: s.ang,
      vang: 0,
      xFrac: s.xFrac,
      yOffset: s.yOffset,
    })),
  );
  const shockwavesRef = useRef<Shockwave[]>([]);
  const zeroGRef = useRef(false);
  const startedRef = useRef(false);
  const isMobileRef = useRef(false);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const dragRef = useRef<{
    idx: number;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    startClientX: number;
    startClientY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickUntilRef = useRef<number[]>(Array(8).fill(0));
  const emailTimerRef = useRef<number | null>(null);

  const [timeText, setTimeText] = useState('--:-- WIB');
  const [zeroG, setZeroG] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [topic, setTopic] = useState<Topic>('Web build');

  useEffect(() => {
    zeroGRef.current = zeroG;
  }, [zeroG]);

  useEffect(() => {
    const syncClock = () => setTimeText(readJakartaTime());
    syncClock();
    const id = window.setInterval(syncClock, 1000);
    return () => {
      window.clearInterval(id);
      if (emailTimerRef.current) window.clearTimeout(emailTimerRef.current);
    };
  }, []);

  const spawnShockwave = useCallback((x: number, y: number, tone: 'lime' | 'cobalt' = 'lime', maxRadius = 320) => {
    shockwavesRef.current.push({
      x,
      y,
      radius: 14,
      maxRadius,
      alpha: 0.9,
      tone,
    });
  }, []);

  const getBounds = useCallback(() => {
    const arena = arenaRef.current;
    const width = arena ? arena.clientWidth : 1000;
    const height = arena ? arena.clientHeight : 640;
    const hudH = topHudRef.current ? topHudRef.current.offsetHeight : 82;
    return {
      width,
      height,
      left: 16,
      right: Math.max(240, width - 16),
      top: Math.max(92, hudH + 22),
      bottom: Math.max(240, height - 22),
    };
  }, []);

  const measureBodies = useCallback(() => {
    bodiesRef.current.forEach((b, i) => {
      const el = tokenRefs.current[i];
      if (!el) return;
      b.w = Math.max(60, el.offsetWidth);
      b.h = Math.max(36, el.offsetHeight);
    });
  }, []);

  const resetCascade = useCallback(
    (fromTop = true) => {
      const bounds = getBounds();
      measureBodies();
      const usableW = Math.max(200, bounds.right - bounds.left);

      bodiesRef.current.forEach((b, i) => {
        const seed = INITIAL_SEEDS[i];
        const minX = bounds.left + b.w * 0.5;
        const maxX = Math.max(minX, bounds.right - b.w * 0.5);
        const targetX = bounds.left + usableW * seed.xFrac;
        b.x = Math.max(minX, Math.min(maxX, targetX));
        b.y = fromTop
          ? bounds.top + 8 + (i % 3) * 18
          : Math.min(bounds.bottom - b.h * 0.5, bounds.top + b.h * 0.5 + seed.yOffset);
        b.vx = (i % 2 === 0 ? 1 : -1) * (24 + i * 7);
        b.vy = fromTop ? 40 + i * 22 : 0;
        b.ang = seed.ang;
        b.vang = (i % 2 === 0 ? 1 : -1) * 0.08;
      });

      const cx = (bounds.left + bounds.right) * 0.5;
      const cy = (bounds.top + bounds.bottom) * 0.45;
      spawnShockwave(cx, cy, 'lime', Math.max(bounds.width, bounds.height) * 0.55);
    },
    [getBounds, measureBodies, spawnShockwave],
  );

  // Main 60fps Canvas Magnetic Vector-Field & Rigid-Body Physics Loop
  useEffect(() => {
    const arena = arenaRef.current;
    const canvas = canvasRef.current;
    if (!arena || !canvas) return;

    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobileQuery = window.matchMedia('(max-width: 768px)');

    const syncMode = () => {
      isMobileRef.current = mobileQuery.matches || arena.clientWidth < 720;
      if (isMobileRef.current) {
        tokenRefs.current.forEach((el) => {
          if (el) el.style.transform = '';
        });
      }
    };

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, arena.clientWidth);
      const h = Math.max(1, arena.clientHeight);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      syncMode();
      measureBodies();
      if (!startedRef.current && !isMobileRef.current) {
        resetCascade(false);
        startedRef.current = true;
      }
    };

    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(arena);
    tokenRefs.current.forEach((el) => {
      if (el) ro.observe(el);
    });
    syncCanvasSize();

    // Re-trigger initial graceful cascade when scrolled into view on desktop
    let hasDroppedOnView = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasDroppedOnView && !isMobileRef.current && !reducedMotion) {
          hasDroppedOnView = true;
          startedRef.current = true;
          resetCascade(true);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(arena);

    let raf = 0;
    let lastNow = performance.now();

    const stepPhysics = (dt: number) => {
      if (isMobileRef.current || reducedMotion) {
        if (!isMobileRef.current) {
          // Place cleanly in resting positions for reduced-motion users
          const bodies = bodiesRef.current;
          bodies.forEach((b, i) => {
            const el = tokenRefs.current[i];
            if (!el) return;
            const bounds = getBounds();
            const minX = bounds.left + b.w * 0.5;
            const maxX = Math.max(minX, bounds.right - b.w * 0.5);
            const x = Math.max(minX, Math.min(maxX, bounds.left + (bounds.right - bounds.left) * b.xFrac));
            const y = Math.min(bounds.bottom - b.h * 0.5, bounds.top + b.h * 0.5 + b.yOffset + 40);
            el.style.transform = `translate3d(${(x - b.w * 0.5).toFixed(1)}px, ${(y - b.h * 0.5).toFixed(1)}px, 0)`;
          });
        }
        return;
      }

      const bounds = getBounds();
      const bodies = bodiesRef.current;
      const isZeroG = zeroGRef.current;
      const draggingIdx = dragRef.current ? dragRef.current.idx : -1;
      const substeps = 4;
      const subDt = dt / substeps;

      for (let step = 0; step < substeps; step++) {
        // 1. Integrate velocities & forces
        for (let i = 0; i < bodies.length; i++) {
          if (i === draggingIdx) continue;
          const b = bodies[i];

          if (isZeroG) {
            // Subtle weightless drift + gentle cursor ripple
            const t = lastNow * 0.0012 + i * 1.4;
            b.vx += Math.cos(t) * 28 * subDt;
            b.vy += Math.sin(t * 0.9) * 28 * subDt;

            if (pointerRef.current.active) {
              const dx = b.x - pointerRef.current.x;
              const dy = b.y - pointerRef.current.y;
              const d = Math.hypot(dx, dy);
              if (d > 8 && d < 220) {
                const push = ((220 - d) / 220) * 260 * subDt;
                b.vx += (dx / d) * push;
                b.vy += (dy / d) * push;
              }
            }
            b.vx *= Math.pow(0.84, subDt);
            b.vy *= Math.pow(0.84, subDt);
          } else {
            b.vy += 1280 * subDt;
            b.vx *= Math.pow(0.92, subDt);
          }

          b.x += b.vx * subDt;
          b.y += b.vy * subDt;
          b.ang += b.vang * subDt;
          b.vang *= Math.pow(0.25, subDt);
          // Spring angle gently back near readable upright range
          b.ang += (INITIAL_SEEDS[i].ang - b.ang) * 2.2 * subDt;
          b.ang = Math.max(-0.26, Math.min(0.26, b.ang));
        }

        // Helper computes effective rotated bounding half-extents so tilted pills never touch
        const halfExtent = (b: PhysicsBody) => {
          const c = Math.abs(Math.cos(b.ang));
          const s = Math.abs(Math.sin(b.ang));
          return {
            hw: (b.w * c + b.h * s) * 0.5,
            hh: (b.h * c + b.w * s) * 0.5,
          };
        };

        // 2. Arena walls, HUD ceiling, and bottom dock floor collisions
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const { hw, hh } = halfExtent(b);
          const bounce = isZeroG ? 0.82 : 0.42;

          if (b.x - hw < bounds.left) {
            b.x = bounds.left + hw;
            if (Math.abs(b.vx) > 420) spawnShockwave(bounds.left, b.y, 'cobalt', 170);
            b.vx = Math.abs(b.vx) * bounce;
          } else if (b.x + hw > bounds.right) {
            b.x = bounds.right - hw;
            if (Math.abs(b.vx) > 420) spawnShockwave(bounds.right, b.y, 'cobalt', 170);
            b.vx = -Math.abs(b.vx) * bounce;
          }

          if (b.y - hh < bounds.top) {
            b.y = bounds.top + hh;
            b.vy = Math.abs(b.vy) * bounce;
          } else if (b.y + hh > bounds.bottom) {
            b.y = bounds.bottom - hh;
            if (!isZeroG && Math.abs(b.vy) > 520) {
              spawnShockwave(b.x, bounds.bottom, 'lime', 160);
            }
            b.vy = -Math.abs(b.vy) * bounce;
            if (!isZeroG && Math.abs(b.vy) < 32) {
              b.vy = 0;
              b.vx *= Math.pow(0.15, subDt);
            }
          }
        }

        // 3. Pairwise rotated-AABB rigid separation so tilted tokens never overlap text
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const b = bodies[j];
            const ea = halfExtent(a);
            const eb = halfExtent(b);
            const pad = 12;
            const overlapX = ea.hw + eb.hw + pad - Math.abs(a.x - b.x);
            const overlapY = ea.hh + eb.hh + pad - Math.abs(a.y - b.y);
            if (overlapX <= 0 || overlapY <= 0) continue;

            const aPinned = i === draggingIdx;
            const bPinned = j === draggingIdx;

            if (overlapX < overlapY) {
              const dir = a.x < b.x ? -1 : 1;
              if (aPinned) {
                b.x -= dir * overlapX;
                b.vx = -dir * Math.max(Math.abs(b.vx) * 0.5, 45);
              } else if (bPinned) {
                a.x += dir * overlapX;
                a.vx = dir * Math.max(Math.abs(a.vx) * 0.5, 45);
              } else {
                a.x += dir * overlapX * 0.5;
                b.x -= dir * overlapX * 0.5;
                const avgVx = (a.vx + b.vx) * 0.5;
                const relVx = (a.vx - b.vx) * 0.35;
                a.vx = avgVx - relVx;
                b.vx = avgVx + relVx;
              }
            } else {
              const dir = a.y < b.y ? -1 : 1;
              if (aPinned) {
                b.y -= dir * overlapY;
                b.vy = -dir * Math.max(Math.abs(b.vy) * 0.5, 45);
              } else if (bPinned) {
                a.y += dir * overlapY;
                a.vy = dir * Math.max(Math.abs(a.vy) * 0.5, 45);
              } else {
                a.y += dir * overlapY * 0.5;
                b.y -= dir * overlapY * 0.5;
                const avgVy = (a.vy + b.vy) * 0.5;
                const relVy = (a.vy - b.vy) * 0.35;
                a.vy = avgVy - relVy;
                b.vy = avgVy + relVy;
                a.vang += dir * 0.04;
                b.vang -= dir * 0.04;
              }
            }
          }
        }
      }

      // Sync DOM transforms at 60fps directly via refs
      for (let i = 0; i < bodies.length; i++) {
        const el = tokenRefs.current[i];
        if (!el) continue;
        const b = bodies[i];
        el.style.transform = `translate3d(${(b.x - b.w * 0.5).toFixed(1)}px, ${(b.y - b.h * 0.5).toFixed(1)}px, 0) rotate(${b.ang.toFixed(3)}rad)`;
      }
    };

    const drawCanvas = (dt: number, now: number) => {
      if (!ctx) return;
      const w = arena.clientWidth;
      const h = arena.clientHeight;
      const isDay = document.documentElement.dataset.theme === 'day';

      ctx.clearRect(0, 0, w, h);

      // Soft ambient spotlight near cursor
      const px = pointerRef.current.active ? pointerRef.current.x : w * 0.5;
      const py = pointerRef.current.active ? pointerRef.current.y : h * 0.48;
      if (pointerRef.current.active) {
        const rad = ctx.createRadialGradient(px, py, 10, px, py, 320);
        rad.addColorStop(0, isDay ? 'rgba(37, 99, 235, 0.14)' : 'rgba(203, 228, 82, 0.13)');
        rad.addColorStop(0.5, isDay ? 'rgba(203, 228, 82, 0.08)' : 'rgba(37, 99, 235, 0.09)');
        rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);
      }

      // Reactive magnetic vector-field grid
      const step = isMobileRef.current ? 42 : 38;
      const cols = Math.floor(w / step);
      const rows = Math.floor(h / step);
      const offsetX = (w - cols * step) * 0.5;
      const offsetY = (h - rows * step) * 0.5;
      const ambientPhase = now * 0.0008;

      ctx.lineWidth = 1.25;
      ctx.lineCap = 'round';

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const gx = offsetX + c * step;
          const gy = offsetY + r * step;
          const dx = px - gx;
          const dy = py - gy;
          const dist = Math.hypot(dx, dy);

          // Check distance against expanding shockwaves too
          let waveBoost = 0;
          for (let k = 0; k < shockwavesRef.current.length; k++) {
            const sw = shockwavesRef.current[k];
            const dWave = Math.abs(Math.hypot(gx - sw.x, gy - sw.y) - sw.radius);
            if (dWave < 48) {
              waveBoost = Math.max(waveBoost, (1 - dWave / 48) * sw.alpha);
            }
          }

          const prox = pointerRef.current.active ? Math.max(0, 1 - dist / 260) : 0;
          const angle =
            pointerRef.current.active && dist > 1
              ? Math.atan2(dy, dx)
              : Math.sin(c * 0.35 + ambientPhase) * 0.55 + Math.cos(r * 0.35 - ambientPhase) * 0.35;
          const len = 5 + prox * 8.5 + waveBoost * 7;
          const alpha = 0.12 + prox * 0.65 + waveBoost * 0.55;

          if (prox > 0.2 || waveBoost > 0.2) {
            ctx.strokeStyle = isDay
              ? `rgba(37, 99, 235, ${Math.min(0.95, alpha).toFixed(2)})`
              : `rgba(203, 228, 82, ${Math.min(0.95, alpha).toFixed(2)})`;
          } else {
            ctx.strokeStyle = isDay
              ? `rgba(80, 93, 133, ${alpha.toFixed(2)})`
              : `rgba(127, 178, 255, ${alpha.toFixed(2)})`;
          }

          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          ctx.beginPath();
          ctx.moveTo(gx - cosA * len * 0.5, gy - sinA * len * 0.5);
          ctx.lineTo(gx + cosA * len * 0.5, gy + sinA * len * 0.5);
          ctx.stroke();
        }
      }

      // Draw & advance expanding shockwave rings
      for (let i = shockwavesRef.current.length - 1; i >= 0; i--) {
        const sw = shockwavesRef.current[i];
        sw.radius += 480 * dt;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          shockwavesRef.current.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        if (sw.tone === 'lime') {
          ctx.strokeStyle = isDay
            ? `rgba(37, 99, 235, ${(sw.alpha * 0.55).toFixed(2)})`
            : `rgba(203, 228, 82, ${(sw.alpha * 0.6).toFixed(2)})`;
        } else {
          ctx.strokeStyle = isDay
            ? `rgba(16, 23, 56, ${(sw.alpha * 0.4).toFixed(2)})`
            : `rgba(127, 178, 255, ${(sw.alpha * 0.55).toFixed(2)})`;
        }
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;
      stepPhysics(dt);
      drawCanvas(dt, now);
      if (!reducedMotion) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [getBounds, measureBodies, resetCascade, spawnShockwave]);

  const handleArenaPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    pointerRef.current = { x: px, y: py, active: event.pointerType !== 'touch' };

    const g = dragRef.current;
    if (!g || g.pointerId !== event.pointerId) return;

    if (Math.hypot(event.clientX - g.startClientX, event.clientY - g.startClientY) >= 7) {
      g.moved = true;
    }

    const b = bodiesRef.current[g.idx];
    const bounds = getBounds();
    const minX = bounds.left + b.w * 0.5;
    const maxX = Math.max(minX, bounds.right - b.w * 0.5);
    const minY = bounds.top + b.h * 0.5;
    const maxY = Math.max(minY, bounds.bottom - b.h * 0.5);

    const nextX = Math.max(minX, Math.min(maxX, px - g.offsetX));
    const nextY = Math.max(minY, Math.min(maxY, py - g.offsetY));

    b.vx = Math.max(-1400, Math.min(1400, (nextX - g.lastX) * 54));
    b.vy = Math.max(-1400, Math.min(1400, (nextY - g.lastY) * 54));
    b.x = nextX;
    b.y = nextY;
    g.lastX = nextX;
    g.lastY = nextY;
  };

  const handleTokenPointerDown = (idx: number, event: ReactPointerEvent<HTMLElement>) => {
    if (isMobileRef.current || !event.isPrimary || event.button !== 0) return;
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const b = bodiesRef.current[idx];
    dragRef.current = {
      idx,
      pointerId: event.pointerId,
      offsetX: px - b.x,
      offsetY: py - b.y,
      startClientX: event.clientX,
      startClientY: event.clientY,
      lastX: b.x,
      lastY: b.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleTokenPointerUp = (idx: number, event: ReactPointerEvent<HTMLElement>) => {
    const g = dragRef.current;
    if (!g || g.idx !== idx || g.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (g.moved) {
      suppressClickUntilRef.current[idx] = performance.now() + 260;
    }
  };

  const shouldSuppressClick = (idx: number, event: ReactMouseEvent<HTMLElement>) => {
    if (performance.now() < suppressClickUntilRef.current[idx]) {
      event.preventDefault();
      event.stopPropagation();
      return true;
    }
    return false;
  };

  const handleToggleZeroG = () => {
    setZeroG((prev) => {
      const next = !prev;
      zeroGRef.current = next;
      const bounds = getBounds();
      if (next) {
        bodiesRef.current.forEach((b, i) => {
          b.vy -= 220 + i * 24;
          b.vx += (i % 2 === 0 ? 1 : -1) * 90;
        });
      }
      spawnShockwave(
        (bounds.left + bounds.right) * 0.5,
        (bounds.top + bounds.bottom) * 0.5,
        'cobalt',
        360,
      );
      return next;
    });
  };

  const handleCopyEmail = async (idx: number, event: ReactMouseEvent<HTMLButtonElement>) => {
    if (shouldSuppressClick(idx, event)) return;
    const b = bodiesRef.current[idx];
    spawnShockwave(b.x, b.y, 'lime', 420);
    try {
      await navigator.clipboard.writeText(email);
      setEmailCopied(true);
      if (emailTimerRef.current) window.clearTimeout(emailTimerRef.current);
      emailTimerRef.current = window.setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      setEmailCopied(false);
    }
  };

  const handleTopicClick = (idx: number, value: Topic, event: ReactMouseEvent<HTMLButtonElement>) => {
    if (shouldSuppressClick(idx, event)) return;
    setTopic(value);
    const b = bodiesRef.current[idx];
    spawnShockwave(b.x, b.y, 'cobalt', 200);
  };

  const mailHref = useMemo(() => {
    const subject = `${topic} inquiry`;
    const body = `Hi Syad,\n\nI wanted to reach out about ${topic.toLowerCase()}.`;
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [email, topic]);

  return (
    <div
      ref={arenaRef}
      className={styles.arena}
      onPointerMove={handleArenaPointerMove}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      <canvas ref={canvasRef} className={styles.fieldCanvas} aria-hidden="true" />

      {/* Layer 2A: Top HUD Bar */}
      <div ref={topHudRef} className={styles.topHud}>
        <div className={styles.hudTitleGroup}>
          <h1 className={styles.headline}>Let’s build something together.</h1>
        </div>

        <div className={styles.hudControls}>
          <div className={styles.clockChip} aria-label="Local time in Indonesia">
            <span className={styles.clockValue}>{timeText}</span>
            <span className={styles.clockPlace}>Indonesia</span>
          </div>

          <button
            type="button"
            className={styles.controlPill}
            aria-pressed={zeroG}
            onClick={handleToggleZeroG}
          >
            {zeroG ? 'Gravity' : 'Zero G'}
          </button>

          <button
            type="button"
            className={styles.controlPill}
            onClick={() => resetCascade(true)}
          >
            Drop again
          </button>
        </div>
      </div>

      {/* Layer 3: Draggable & Throwable Physics Contact Tokens */}
      <div className={styles.tokensLayer}>
        <button
          ref={(el) => {
            tokenRefs.current[0] = el;
          }}
          type="button"
          className={`${styles.token} ${styles.tokenPrimary}`}
          data-copied={emailCopied}
          onPointerDown={(e) => handleTokenPointerDown(0, e)}
          onPointerUp={(e) => handleTokenPointerUp(0, e)}
          onPointerCancel={(e) => handleTokenPointerUp(0, e)}
          onClick={(e) => handleCopyEmail(0, e)}
        >
          <span className={styles.tokenTextLg}>
            {emailCopied ? 'Copied to clipboard ✓' : email}
          </span>
          <span className={styles.tokenGlyph} aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <rect x="9" y="9" width="11" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </button>

        <a
          ref={(el) => {
            tokenRefs.current[1] = el;
          }}
          href={mailHref}
          draggable={false}
          className={`${styles.token} ${styles.tokenCobalt} ${styles.shapeChamfer}`}
          onPointerDown={(e) => handleTokenPointerDown(1, e)}
          onPointerUp={(e) => handleTokenPointerUp(1, e)}
          onPointerCancel={(e) => handleTokenPointerUp(1, e)}
          onClick={(e) => shouldSuppressClick(1, e)}
        >
          <span className={styles.tokenTextMd}>Open mail app</span>
          <Arrow diagonal />
        </a>

        <a
          ref={(el) => {
            tokenRefs.current[2] = el;
          }}
          href={github}
          target="_blank"
          rel="noreferrer"
          draggable={false}
          className={`${styles.token} ${styles.tokenPaper} ${styles.shapeDisc}`}
          onPointerDown={(e) => handleTokenPointerDown(2, e)}
          onPointerUp={(e) => handleTokenPointerUp(2, e)}
          onPointerCancel={(e) => handleTokenPointerUp(2, e)}
          onClick={(e) => shouldSuppressClick(2, e)}
        >
          <span className={styles.tokenStack}>
            <strong className={styles.tokenTextMd}>GitHub</strong>
            <span className={styles.tokenSub}>@Syd-max</span>
          </span>
          <Arrow diagonal />
        </a>

        <a
          ref={(el) => {
            tokenRefs.current[3] = el;
          }}
          href={linkedin}
          target="_blank"
          rel="noreferrer"
          draggable={false}
          className={`${styles.token} ${styles.tokenGlass} ${styles.shapeLeaf}`}
          onPointerDown={(e) => handleTokenPointerDown(3, e)}
          onPointerUp={(e) => handleTokenPointerUp(3, e)}
          onPointerCancel={(e) => handleTokenPointerUp(3, e)}
          onClick={(e) => shouldSuppressClick(3, e)}
        >
          <span className={styles.tokenStack}>
            <strong className={styles.tokenTextMd}>LinkedIn</strong>
            <span className={styles.tokenSub}>Irsyad Andika</span>
          </span>
          <Arrow diagonal />
        </a>

        {TOPICS.map((item, idx) => {
          const bodyIdx = 4 + idx;
          const active = topic === item;
          const shapeClass = [
            styles.shapeArch,
            styles.shapeCoin,
            styles.shapeBubble,
            styles.shapeSticker,
          ][idx];
          const isSticker = idx === 3;
          return (
            <button
              key={item}
              ref={(el) => {
                tokenRefs.current[bodyIdx] = el;
              }}
              type="button"
              className={`${styles.token} ${styles.tokenTopic} ${shapeClass}`}
              aria-pressed={active}
              onPointerDown={(e) => handleTokenPointerDown(bodyIdx, e)}
              onPointerUp={(e) => handleTokenPointerUp(bodyIdx, e)}
              onPointerCancel={(e) => handleTokenPointerUp(bodyIdx, e)}
              onClick={(e) => handleTopicClick(bodyIdx, item, e)}
            >
              {isSticker ? (
                <>
                  <svg viewBox="0 0 110 110" className={styles.stickerSvg} aria-hidden="true">
                    <path d={STICKER_PATH} className={styles.stickerPath} />
                  </svg>
                  <span className={styles.stickerLabel}>{item}</span>
                </>
              ) : (
                item
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
