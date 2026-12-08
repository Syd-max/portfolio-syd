'use client';

import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { Project } from '@/lib/types';
import { screenshots, showcaseGalleries } from '@/lib/screenshots';
import {
  CurvedCylinderRenderer,
  projectConvexDrumNdcX,
  type CylinderSlotDraw,
} from '@/lib/curved-cylinder';
import { drawProjectShowcaseCanvas, type ShowcaseSlideVariant } from '@/lib/project-showcase-canvas';
import styles from './projects-showcase.module.css';

type SlideDef = {
  id: string;
  caption: string;
  variant: ShowcaseSlideVariant;
  imageSrc?: string;
  imageAlt?: string;
};

type RingSlot = {
  slotIndex: number;
  projectIndex: number;
};

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function wrapIndex(index: number, length: number) {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

function shortestDelta(slotIndex: number, pos: number, ringCount: number) {
  if (ringCount <= 1) return 0;
  return ((((slotIndex - pos) % ringCount) + ringCount * 1.5) % ringCount) - ringCount * 0.5;
}

function projectImageSource(project: Project) {
  return screenshots[project.slug]?.src || showcaseGalleries[project.slug]?.[0]?.src || project.image_url;
}

function buildSlides(project: Project): SlideDef[] {
  const realGallery = showcaseGalleries[project.slug];
  if (realGallery && realGallery.length > 0) {
    return realGallery.map((item, idx) => ({
      id: `live-${idx + 1}`,
      caption: item.caption,
      variant: 'detail',
      imageSrc: item.src,
      imageAlt: item.alt,
    }));
  }

  const realShot = screenshots[project.slug];
  const liveImageSrc = project.image_url || realShot?.src;
  const liveImageAlt = realShot?.alt || `${project.title} live website preview`;

  return [
    {
      id: 'hero',
      caption: 'Hero, Selected Visual & Overview',
      variant: 'hero',
    },
    {
      id: 'detail',
      caption: liveImageSrc ? 'Live Website Capture' : 'Interface & Metadata Window',
      variant: 'detail',
      imageSrc: liveImageSrc,
      imageAlt: liveImageAlt,
    },
    {
      id: 'grid',
      caption: 'Visual System & Color Palette',
      variant: 'grid',
    },
    {
      id: 'architecture',
      caption: 'Toolkit & Architecture',
      variant: 'architecture',
    },
    {
      id: 'process',
      caption: 'Build Process & Delivery',
      variant: 'process',
    },
  ];
}

function CanvasSlide({
  project,
  variant,
  width,
  height,
}: {
  project: Project;
  variant: ShowcaseSlideVariant;
  width: number;
  height: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawProjectShowcaseCanvas(canvas, project, variant);
  }, [project, variant]);

  return <canvas ref={canvasRef} width={width} height={height} />;
}

export function ProjectsShowcase({ projects }: { projects: Project[] }) {
  const total = projects.length;
  const initialIndex = total >= 3 ? 1 : 0;

  // Build 12 cylindrical slots around 360deg so multiple flanking cards wrap smoothly on both sides
  const ringSlots = useMemo<RingSlot[]>(() => {
    if (total === 0) return [];
    if (total === 1) return [{ slotIndex: 0, projectIndex: 0 }];
    const repeats = total >= 10 ? 1 : Math.ceil(12 / total);
    const list: RingSlot[] = [];
    for (let r = 0; r < repeats; r++) {
      for (let p = 0; p < total; p++) {
        list.push({ slotIndex: list.length, projectIndex: p });
      }
    }
    return list;
  }, [total]);

  const ringCount = ringSlots.length;
  const slotAngle = ringCount > 1 ? (Math.PI * 2) / ringCount : 0.54;
  const halfAngle = slotAngle * 0.5;

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [swapping, setSwapping] = useState(false);
  const [isCaseOpen, setIsCaseOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isDay, setIsDay] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [isStageReady, setIsStageReady] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [portraitMap, setPortraitMap] = useState<Record<string, boolean>>({});

  const stageRef = useRef<HTMLDivElement>(null);
  const cylinderCanvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CurvedCylinderRenderer | null>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const galleryScrollRef = useRef<HTMLDivElement>(null);
  const galleryCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const minimapFrameRef = useRef<HTMLDivElement>(null);
  const minimapCounterRef = useRef<HTMLDivElement>(null);
  const minimapThumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const currentPosRef = useRef(initialIndex);
  const targetPosRef = useRef(initialIndex);
  const prevPosRef = useRef(initialIndex);
  const smoothVelRef = useRef(0);
  const activeIdxRef = useRef(initialIndex);
  const isCaseOpenRef = useRef(false);
  const isDayRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const dragMovedDistRef = useRef(0);
  const wheelCooldownRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isCaseOpenRef.current = isCaseOpen;
  }, [isCaseOpen]);

  useEffect(() => {
    isDayRef.current = isDay;
  }, [isDay]);

  // Sync with global html[data-theme] controlled by PullLamp
  useEffect(() => {
    const syncFromDom = () => {
      setIsDay(document.documentElement.dataset.theme === 'day');
    };
    syncFromDom();
    const observer = new MutationObserver(syncFromDom);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  const updateHUD = useCallback(
    (nextRawIdx: number) => {
      if (total === 0) return;
      const wrapped = wrapIndex(nextRawIdx, total);
      if (wrapped === activeIdxRef.current) return;
      activeIdxRef.current = wrapped;
      setSwapping(true);
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = window.setTimeout(() => {
        setActiveIndex(wrapped);
        setSwapping(false);
      }, 120);
    },
    [total],
  );

  const updateMinimapFrameForIndex = useCallback((idx: number) => {
    const thumb = minimapThumbRefs.current[idx];
    if (!thumb) return;
    const left = thumb.offsetLeft;
    const top = thumb.offsetTop;
    const w = thumb.offsetWidth || 128;
    const h = thumb.offsetHeight || 84;
    if (minimapFrameRef.current) {
      minimapFrameRef.current.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      minimapFrameRef.current.style.width = `${w + 8}px`;
      minimapFrameRef.current.style.height = `${h + 8}px`;
    }
    if (minimapCounterRef.current) {
      minimapCounterRef.current.style.transform = `translate3d(0, ${(top + h * 0.5 - 6).toFixed(1)}px, 0)`;
    }
  }, []);

  const openCaseStudy = useCallback(
    (projIndex: number) => {
      const wrapped = wrapIndex(projIndex, total);
      if (!projects[wrapped]) return;
      activeIdxRef.current = wrapped;
      setActiveIndex(wrapped);
      setActiveSlideIdx(0);
      setIsCaseOpen(true);
      if (galleryScrollRef.current) {
        galleryScrollRef.current.scrollTop = 0;
      }
      requestAnimationFrame(() => updateMinimapFrameForIndex(0));
    },
    [projects, total, updateMinimapFrameForIndex],
  );

  const closeCaseStudy = useCallback(() => {
    setIsCaseOpen(false);
  }, []);

  const getStageScales = useCallback((width: number, height: number) => {
    const stageAspect = Math.max(0.5, width / Math.max(height, 1));
    const texAspect = 1280 / 840;
    const edgeCylX = halfAngle / (0.35 + 0.76 * halfAngle);
    const centerHalfHeightNdc = 0.94;
    const maxCenterHalfNdcX = stageAspect < 1.3 ? 0.88 : 0.66;
    const idealWidthScale = (centerHalfHeightNdc * texAspect) / (edgeCylX * stageAspect);
    const maxWidthScale = maxCenterHalfNdcX / edgeCylX;
    const widthScale = Math.min(idealWidthScale, maxWidthScale);
    const heightScale = (edgeCylX * widthScale * stageAspect) / (centerHalfHeightNdc * texAspect);
    return { widthScale, heightScale };
  }, [halfAngle]);

  // Initialize WebGL Curved Cylinder, build crisp offscreen textures, and run animation loop
  useEffect(() => {
    if (total === 0 || webglFallback) return;
    const canvas = cylinderCanvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let renderer: CurvedCylinderRenderer;
    try {
      renderer = new CurvedCylinderRenderer(canvas);
    } catch {
      setWebglFallback(true);
      setIsStageReady(true);
      return;
    }
    rendererRef.current = renderer;

    const maxTexSize = renderer.getMaxTextureSize();
    const texW = maxTexSize >= 4096 ? 4096 : 2048;
    const texH = texW / 2;

    const drawCanvases = projects.map(() => {
      const c = document.createElement('canvas');
      c.width = maxTexSize >= 4096 ? 3840 : 1920;
      c.height = maxTexSize >= 4096 ? 2520 : 1260;
      return c;
    });
    const texCanvases = projects.map(() => {
      const c = document.createElement('canvas');
      c.width = texW;
      c.height = texH;
      return c;
    });
    const syncPotTexture = (idx: number) => {
      const src = drawCanvases[idx];
      const dst = texCanvases[idx];
      const dctx = dst.getContext('2d');
      if (dctx) {
        dctx.clearRect(0, 0, dst.width, dst.height);
        dctx.imageSmoothingEnabled = true;
        dctx.imageSmoothingQuality = 'high';
        dctx.drawImage(src, 0, 0, dst.width, dst.height);
      }
    };
    const loadedImgs: (HTMLImageElement | null)[] = projects.map(() => null);

    // Draw initial canvases only for projects without external screenshots;
    // projects with screenshots decode off-thread before initial texture upload.
    projects.forEach((proj, idx) => {
      if (!projectImageSource(proj)) {
        drawProjectShowcaseCanvas(drawCanvases[idx], proj, 'hero', null);
        syncPotTexture(idx);
      }
    });
    renderer.setTextures(texCanvases);

    let cancelled = false;
    let revealed = false;
    const revealStage = () => {
      if (cancelled || revealed) return;
      revealed = true;
      requestAnimationFrame(() => {
        if (!cancelled) setIsStageReady(true);
      });
    };

    const revealTimer = window.setTimeout(revealStage, 260);
    const hasMissingScreenshot = projects.some((proj) => !projectImageSource(proj));
    if (hasMissingScreenshot) {
      document.fonts?.ready.then(() => {
        if (cancelled) return;
        projects.forEach((proj, idx) => {
          if (!loadedImgs[idx]) {
            drawProjectShowcaseCanvas(drawCanvases[idx], proj, 'hero', null);
            syncPotTexture(idx);
            renderer.updateTexture(idx, texCanvases[idx]);
          }
        });
      });
    }

    const decodePromises = projects.map(async (proj, idx) => {
      const src = projectImageSource(proj);
      if (!src) return;
      const img = new window.Image();
      if (/^https?:\/\//.test(src)) img.crossOrigin = 'anonymous';
      img.src = src;
      try {
        await img.decode();
        if (cancelled) return;
        loadedImgs[idx] = img;
        drawProjectShowcaseCanvas(drawCanvases[idx], proj, 'hero', img);
        syncPotTexture(idx);
        renderer.updateTexture(idx, texCanvases[idx]);
      } catch {
        if (cancelled) return;
        drawProjectShowcaseCanvas(drawCanvases[idx], proj, 'hero', null);
        syncPotTexture(idx);
        renderer.updateTexture(idx, texCanvases[idx]);
      }
    });

    Promise.allSettled(decodePromises).then(() => {
      window.clearTimeout(revealTimer);
      revealStage();
    });

    const handleResize = () => {
      const box = stage.getBoundingClientRect();
      renderer.resize(box.width, box.height);
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(stage);
    handleResize();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const tick = () => {
      if (!isDraggingRef.current) {
        if (reducedMotion) {
          currentPosRef.current = targetPosRef.current;
        } else {
          currentPosRef.current += (targetPosRef.current - currentPosRef.current) * 0.11;
        }
      }

      const rawVel = currentPosRef.current - prevPosRef.current;
      prevPosRef.current = currentPosRef.current;
      smoothVelRef.current += (rawVel - smoothVelRef.current) * 0.22;

      const box = stage.getBoundingClientRect();
      const { widthScale, heightScale } = getStageScales(box.width, box.height);

      const visibleSlots: CylinderSlotDraw[] = [];
      for (let i = 0; i < ringSlots.length; i++) {
        const slot = ringSlots[i];
        const delta = shortestDelta(slot.slotIndex, currentPosRef.current, ringCount);
        const centerAngle = delta * slotAngle;
        if (Math.abs(centerAngle) < 2.2) {
          visibleSlots.push({
            slotIndex: slot.slotIndex,
            centerAngle,
            textureIndex: slot.projectIndex,
          });
        }
      }

      renderer.render(visibleSlots, {
        halfAngle,
        slotAngle,
        widthScale,
        heightScale,
        velocity: reducedMotion ? 0 : clamp(smoothVelRef.current * 5.2, -1.0, 1.0),
        isDay: isDayRef.current,
      });

      const ticks = rulerRef.current?.children;
      if (ticks) {
        const fracShift = ((currentPosRef.current % 1) + 1) % 1;
        for (let i = 0; i < ticks.length; i++) {
          if (i === 12) continue;
          const el = ticks[i] as HTMLElement;
          const wave = Math.cos(((i - 12 + fracShift * 4) / 12) * Math.PI * 0.5);
          el.style.opacity = (0.3 + Math.max(0, wave) * 0.55).toFixed(2);
        }
      }

      const nearestWrapped = wrapIndex(Math.round(currentPosRef.current), total);
      if (nearestWrapped !== activeIdxRef.current) {
        updateHUD(nearestWrapped);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      renderer.dispose();
      rendererRef.current = null;
    };
  }, [
    total,
    projects,
    ringSlots,
    ringCount,
    slotAngle,
    halfAngle,
    webglFallback,
    getStageScales,
    updateHUD,
  ]);

  // Wheel & Keyboard listeners (infinite 360deg rotation)
  useEffect(() => {
    if (total === 0) return;

    const onWheel = (event: WheelEvent) => {
      if (isCaseOpenRef.current) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (ringCount <= 1) return;
      targetPosRef.current += delta * 0.0022;

      if (wheelCooldownRef.current) window.clearTimeout(wheelCooldownRef.current);
      wheelCooldownRef.current = window.setTimeout(() => {
        targetPosRef.current = Math.round(targetPosRef.current);
        updateHUD(targetPosRef.current);
      }, 160);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isCaseOpenRef.current) {
        if (event.key === 'Escape') {
          closeCaseStudy();
        }
        return;
      }
      if (event.key === 'ArrowRight' && ringCount > 1) {
        targetPosRef.current = Math.round(targetPosRef.current) + 1;
        updateHUD(targetPosRef.current);
      } else if (event.key === 'ArrowLeft' && ringCount > 1) {
        targetPosRef.current = Math.round(targetPosRef.current) - 1;
        updateHUD(targetPosRef.current);
      } else if (event.key === 'Enter' && document.activeElement === document.body) {
        openCaseStudy(Math.round(targetPosRef.current));
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      if (wheelCooldownRef.current) window.clearTimeout(wheelCooldownRef.current);
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    };
  }, [total, ringCount, updateHUD, openCaseStudy, closeCaseStudy]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isCaseOpen || ringCount <= 1) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = event.clientX;
    dragStartPosRef.current = currentPosRef.current;
    dragMovedDistRef.current = 0;
    stageRef.current?.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || ringCount <= 1) return;
    const dx = event.clientX - dragStartXRef.current;
    dragMovedDistRef.current = dx;
    const sensitivity = Math.max(360, window.innerWidth * 0.44);
    const next = dragStartPosRef.current - dx / sensitivity;
    currentPosRef.current = next;
    targetPosRef.current = next;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    if (stageRef.current?.hasPointerCapture(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }
    const projected = currentPosRef.current + smoothVelRef.current * 5.5;
    targetPosRef.current = Math.round(projected);
    updateHUD(targetPosRef.current);
  };

  const handleStageClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (Math.abs(dragMovedDistRef.current) > 10 || isCaseOpen || total === 0) return;
    const stage = stageRef.current;
    if (!stage) return;

    const box = stage.getBoundingClientRect();
    const { widthScale } = getStageScales(box.width, box.height);
    const ndcX = ((event.clientX - box.left) / Math.max(box.width, 1)) * 2 - 1;

    let hitDelta: number | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < ringSlots.length; i++) {
      const delta = shortestDelta(ringSlots[i].slotIndex, currentPosRef.current, ringCount);
      const centerAngle = delta * slotAngle;
      if (Math.abs(centerAngle) >= 2.2) continue;
      const leftNdc = projectConvexDrumNdcX(
        centerAngle - halfAngle,
        centerAngle,
        slotAngle,
        halfAngle,
        -1,
        widthScale,
      );
      const rightNdc = projectConvexDrumNdcX(
        centerAngle + halfAngle,
        centerAngle,
        slotAngle,
        halfAngle,
        1,
        widthScale,
      );
      if (ndcX >= leftNdc && ndcX <= rightNdc) {
        const centerNdc = (leftNdc + rightNdc) * 0.5;
        const dist = Math.abs(ndcX - centerNdc);
        if (dist < bestDist) {
          bestDist = dist;
          hitDelta = delta;
        }
      }
    }

    if (hitDelta === null) return;
    if (Math.abs(hitDelta) < 0.45) {
      openCaseStudy(Math.round(currentPosRef.current));
    } else if (ringCount > 1) {
      const steps = Math.round(hitDelta);
      targetPosRef.current = Math.round(currentPosRef.current) + steps;
      updateHUD(targetPosRef.current);
    }
  };

  const activeProject = projects[activeIndex] ?? projects[0];
  const activeSlides = useMemo(
    () => (activeProject ? buildSlides(activeProject) : []),
    [activeProject],
  );
  const syncMinimapToScroll = useCallback(() => {
    const el = galleryScrollRef.current;
    if (!el) return;
    const slidesCount = activeSlides.length || 1;
    const elRect = el.getBoundingClientRect();
    const viewCenter = elRect.top + elRect.height * 0.45;

    let closestIdx = 0;
    let closestDist = Infinity;
    for (let i = 0; i < slidesCount; i++) {
      const card = galleryCardRefs.current[i];
      if (!card) continue;
      const r = card.getBoundingClientRect();
      const dist = Math.abs(r.top + r.height * 0.5 - viewCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }

    setActiveSlideIdx(closestIdx);
    updateMinimapFrameForIndex(closestIdx);
  }, [activeSlides.length, updateMinimapFrameForIndex]);

  useEffect(() => {
    if (!isCaseOpen) return;
    const id = requestAnimationFrame(() => updateMinimapFrameForIndex(activeSlideIdx));
    return () => cancelAnimationFrame(id);
  }, [isCaseOpen, activeProject?.id, activeSlideIdx, portraitMap, updateMinimapFrameForIndex]);

  if (!activeProject) {
    return (
      <section className={styles.showcase}>
        <div className={styles.emptyShowcase}>
          <p>New ideas are in the works. Check back soon.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className={styles.showcase}
      aria-label="Projects 3D showcase"
      data-lenis-prevent
    >
      {/* SEAMLESS DUAL-THEME ARCHITECTURAL BACKGROUND LAYER */}
      <div className={styles.bgDecor} aria-hidden="true">
        <div className={styles.bgGlow} />
        <div className={styles.bgGrid} />

        {/* Centered studio orbital framing ring */}
        <svg
          className={styles.bgOrbitCenter}
          viewBox="0 0 600 600"
          fill="none"
        >
          <circle
            cx="300"
            cy="300"
            r="268"
            stroke="var(--bg-shape-stroke)"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
          <circle
            cx="300"
            cy="300"
            r="218"
            stroke="var(--bg-grid-line)"
            strokeWidth="1"
          />
          <path
            d="M300 20v20M300 560v20M20 300h20M560 300h20"
            stroke="var(--bg-shape-strong)"
            strokeWidth="1.2"
          />
        </svg>

        {/* Top-Left corner framing reticle */}
        <svg className={`${styles.bgCorner} ${styles.bgCornerTL}`} viewBox="0 0 120 120" fill="none">
          <path d="M10 46V10h36" stroke="var(--bg-shape-strong)" strokeWidth="1.2" />
          <path d="M24 30h12M30 24v12" stroke="var(--bg-shape-strong)" strokeWidth="1.2" />
          <circle cx="30" cy="30" r="10" stroke="var(--bg-shape-stroke)" strokeWidth="1" />
          <circle cx="56" cy="10" r="2.5" fill="var(--bg-accent-warm)" />
          <path d="M10 62h5M10 70h8M10 78h5" stroke="var(--bg-shape-stroke)" strokeWidth="1.2" />
        </svg>

        {/* Top-Right wireframe asterisk + arc + dot cluster */}
        <svg className={`${styles.bgCorner} ${styles.bgCornerTR}`} viewBox="0 0 140 140" fill="none">
          <path d="M126 84A74 74 0 0 0 52 10" stroke="var(--bg-shape-stroke)" strokeWidth="1" strokeDasharray="3 5" />
          <g transform="translate(88 26)">
            <path
              d="M16 2v28M2 16h28M6 6l20 20M26 6 6 26"
              stroke="var(--bg-shape-strong)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
          <circle cx="64" cy="24" r="2.5" fill="var(--bg-accent-cool)" />
          <circle cx="76" cy="64" r="1.5" fill="var(--bg-dot-color)" />
          <circle cx="86" cy="64" r="1.5" fill="var(--bg-dot-color)" />
          <circle cx="96" cy="64" r="1.5" fill="var(--bg-dot-color)" />
          <circle cx="76" cy="74" r="1.5" fill="var(--bg-dot-color)" />
          <circle cx="86" cy="74" r="1.5" fill="var(--bg-dot-color)" />
          <circle cx="96" cy="74" r="1.5" fill="var(--bg-dot-color)" />
        </svg>

        {/* Bottom-Left dot matrix + stepped vector ticks */}
        <svg className={`${styles.bgCorner} ${styles.bgCornerBL}`} viewBox="0 0 140 120" fill="none">
          <path d="M10 74v36h36" stroke="var(--bg-shape-strong)" strokeWidth="1.2" />
          <path d="M18 96l16-16" stroke="var(--bg-shape-stroke)" strokeWidth="1.1" />
          <rect x="54" y="102" width="14" height="2" rx="1" fill="var(--bg-accent-cool)" />
          <rect x="72" y="102" width="6" height="2" rx="1" fill="var(--bg-shape-strong)" />
          <circle cx="18" cy="46" r="1.6" fill="var(--bg-dot-color)" />
          <circle cx="28" cy="46" r="1.6" fill="var(--bg-dot-color)" />
          <circle cx="38" cy="46" r="1.6" fill="var(--bg-dot-color)" />
          <circle cx="18" cy="56" r="1.6" fill="var(--bg-dot-color)" />
          <circle cx="28" cy="56" r="1.6" fill="var(--bg-dot-color)" />
          <circle cx="38" cy="56" r="1.6" fill="var(--bg-dot-color)" />
        </svg>

        {/* Bottom-Right concentric arcs + diamond reticle */}
        <svg className={`${styles.bgCorner} ${styles.bgCornerBR}`} viewBox="0 0 140 140" fill="none">
          <path d="M130 62a68 68 0 0 0-68 68" stroke="var(--bg-shape-stroke)" strokeWidth="1" />
          <path d="M130 88a42 42 0 0 0-42 42" stroke="var(--bg-shape-strong)" strokeWidth="1.1" strokeDasharray="3 4" />
          <rect
            x="96"
            y="96"
            width="14"
            height="14"
            transform="rotate(45 103 103)"
            stroke="var(--bg-shape-strong)"
            strokeWidth="1.2"
          />
          <circle cx="72" cy="116" r="2.5" fill="var(--bg-accent-warm)" />
        </svg>

        {/* Diagonal inner balance accents */}
        <svg className={`${styles.bgFloat} ${styles.bgFloatUL}`} viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="18" stroke="var(--bg-shape-stroke)" strokeWidth="1" strokeDasharray="2 4" />
          <path d="M32 8v10M32 46v10M8 32h10M46 32h10" stroke="var(--bg-shape-strong)" strokeWidth="1.2" />
          <circle cx="32" cy="32" r="2.2" fill="var(--bg-accent-warm)" />
        </svg>

        <svg className={`${styles.bgFloat} ${styles.bgFloatLR}`} viewBox="0 0 64 64" fill="none">
          <path d="M14 44h36M22 36h20" stroke="var(--bg-shape-stroke)" strokeWidth="1.1" />
          <path d="M32 14v12M26 20h12" stroke="var(--bg-shape-strong)" strokeWidth="1.2" />
          <circle cx="52" cy="44" r="2.2" fill="var(--bg-accent-cool)" />
        </svg>

        {/* Left & Right edge center registration rails */}
        <div className={`${styles.bgEdgeRail} ${styles.bgEdgeRailLeft}`}>
          <span />
          <i />
          <span />
        </div>
        <div className={`${styles.bgEdgeRail} ${styles.bgEdgeRailRight}`}>
          <span />
          <i />
          <span />
        </div>
      </div>

      {/* VIEW 1: 3D CURVED CYLINDRICAL CAROUSEL */}
      <div
        className={`${styles.carouselView} ${!isStageReady ? styles.isEntering : ''} ${
          isCaseOpen ? styles.isHidden : ''
        }`}
      >
        <div
          ref={stageRef}
          className={`${styles.stage3d} ${isDragging ? styles.isDragging : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClick={handleStageClick}
        >
          {webglFallback ? (
            <div
              className={styles.fallbackSlide}
              onClick={() => openCaseStudy(activeIndex)}
            >
              <CanvasSlide project={activeProject} variant="hero" width={1120} height={800} />
            </div>
          ) : (
            <canvas
              ref={cylinderCanvasRef}
              className={styles.cylinderCanvas}
              aria-label="Interactive 3D curved project cylinder"
            />
          )}
        </div>

        <div className={styles.carouselHud}>
          <div
            ref={rulerRef}
            className={styles.rulerScrubber}
            title="Click to scrub between projects"
            onClick={(event) => {
              if (total <= 1) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
              const nextProj = Math.round(ratio * (total - 1));
              const currentWrapped = wrapIndex(Math.round(currentPosRef.current), total);
              const diff =
                ((((nextProj - currentWrapped) % total) + total * 1.5) % total) - total * 0.5;
              targetPosRef.current = Math.round(currentPosRef.current) + Math.round(diff);
              updateHUD(targetPosRef.current);
            }}
          >
            {Array.from({ length: 25 }, (_, i) => (
              <span
                key={i}
                className={`${styles.rulerTick} ${i % 4 === 0 ? styles.rulerTickMajor : ''} ${
                  i === 12 ? styles.rulerTickActive : ''
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            className={styles.projectTitleSlot}
            onClick={() => openCaseStudy(activeIndex)}
          >
            <h1 className={`${styles.projectMainTitle} ${swapping ? styles.swapping : ''}`}>
              {activeProject.title}
            </h1>
          </button>

          <div className={styles.projectMetaRow}>
            <span>{activeProject.category.toUpperCase()}, 2026</span>
            <button
              type="button"
              className={styles.btnViewProject}
              onClick={() => openCaseStudy(activeIndex)}
            >
              VIEW PROJECT
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 2: 3-COLUMN CASE STUDY DETAIL VIEW */}
      <section
        className={`${styles.caseView} ${isCaseOpen ? styles.isOpen : ''}`}
        aria-hidden={!isCaseOpen}
        aria-label={`${activeProject.title} case study`}
      >
        <aside className={styles.caseSidebar} data-lenis-prevent>
          <button
            type="button"
            className={styles.btnBackWork}
            onClick={closeCaseStudy}
            aria-label="Back to work"
          >
            <span className={styles.btnBackIcon} aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 5 8 12l7 7"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className={styles.btnBackLabel}>BACK TO WORK</span>
          </button>

          <h2 className={styles.caseTitle}>{activeProject.title}</h2>
          <p className={styles.caseDesc}>{activeProject.description}</p>

          <div className={styles.caseMetaGroup}>
            <div>
              <div className={styles.metaItemLabel}>Category</div>
              <div className={styles.metaItemValue}>{activeProject.category}</div>
            </div>
            <div>
              <div className={styles.metaItemLabel}>Summary</div>
              <div className={styles.metaItemValue}>{activeProject.summary}</div>
            </div>
            {activeProject.metrics && activeProject.metrics.length > 0 && (
              <div className={styles.caseMetricsRow}>
                {activeProject.metrics.map((m) => (
                  <div key={m.label}>
                    <div className={styles.metaItemLabel}>{m.label}</div>
                    <div className={styles.metaMetricValue}>{m.value}</div>
                  </div>
                ))}
              </div>
            )}
            {activeProject.technologies.length > 0 && (
              <div>
                <div className={styles.metaItemLabel}>Toolkit</div>
                <div className={styles.metaItemValue}>
                  {activeProject.technologies.join(' · ')}
                </div>
              </div>
            )}
          </div>

          <div className={styles.caseActions}>
            {activeProject.live_url && (
              <a
                className={styles.btnVisitSite}
                href={activeProject.live_url}
                target="_blank"
                rel="noreferrer"
              >
                {activeProject.live_url.includes('figma.com')
                  ? 'Open in Figma'
                  : activeProject.live_url.includes('youtu')
                    ? 'Watch on YouTube'
                    : 'Visit the site'}
              </a>
            )}
            {activeProject.secondary_url && (
              <a
                className={`${styles.btnVisitSite} ${styles.btnVisitSecondary}`}
                href={activeProject.secondary_url.url}
                target="_blank"
                rel="noreferrer"
              >
                {activeProject.secondary_url.label}
              </a>
            )}
            {activeProject.github_url && (
              <a
                className={`${styles.btnVisitSite} ${styles.btnVisitSecondary}`}
                href={activeProject.github_url}
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
            )}
            {!activeProject.live_url && !activeProject.github_url && (
              <Link className={styles.btnVisitSite} href="/contact">
                Let’s talk
              </Link>
            )}
          </div>
        </aside>

        <div
          ref={galleryScrollRef}
          className={styles.caseGalleryScroll}
          data-lenis-prevent
          onScroll={() => requestAnimationFrame(syncMinimapToScroll)}
        >
          {activeSlides.map((slide, sIdx) => {
            const slideKey = `${activeProject.id}:${slide.id}`;
            const showImage = slide.imageSrc && !failedImages[slideKey];
            return (
              <div
                key={`${activeProject.id}-${slide.id}`}
                ref={(el) => {
                  galleryCardRefs.current[sIdx] = el;
                }}
                className={styles.gallerySlideCard}
              >
                {showImage ? (
                  <img
                    src={slide.imageSrc}
                    alt={slide.imageAlt || `${activeProject.title} preview`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [slideKey]: true,
                      }))
                    }
                  />
                ) : (
                  <CanvasSlide
                    project={activeProject}
                    variant={slide.variant}
                    width={960}
                    height={630}
                  />
                )}
                <div className={styles.galleryCaption}>
                  <span>{slide.caption}</span>
                  <span>
                    0{sIdx + 1} / 0{activeSlides.length}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <aside className={styles.caseMinimapCol}>
          <div className={styles.minimapInner}>
            <div ref={minimapCounterRef} className={styles.minimapCounter}>
              0{activeSlideIdx + 1} / 0{activeSlides.length}
            </div>
            <div
              className={styles.minimapStrip}
              style={{
                width: portraitMap[activeProject.id]
                  ? 42
                  : activeSlides.length >= 6
                    ? 76
                    : 118,
              }}
            >
              <div ref={minimapFrameRef} className={styles.minimapYellowFrame} />
              {activeSlides.map((slide, sIdx) => {
                const showImage =
                  slide.imageSrc && !failedImages[`${activeProject.id}:${slide.id}`];
                return (
                  <button
                    key={`${activeProject.id}-thumb-${slide.id}`}
                    ref={(el) => {
                      minimapThumbRefs.current[sIdx] = el;
                    }}
                    type="button"
                    aria-label={`Jump to slide ${sIdx + 1}: ${slide.caption}`}
                    className={`${styles.minimapThumb} ${
                      sIdx === activeSlideIdx ? styles.minimapThumbActive : ''
                    }`}
                    onClick={() => {
                      galleryCardRefs.current[sIdx]?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center',
                      });
                    }}
                  >
                    {showImage ? (
                      <img
                        src={slide.imageSrc}
                        alt=""
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onLoad={(e) => {
                          const img = e.currentTarget;
                          if (img.naturalHeight > img.naturalWidth * 1.25 && !portraitMap[activeProject.id]) {
                            setPortraitMap((prev) => ({ ...prev, [activeProject.id]: true }));
                          }
                          requestAnimationFrame(() => updateMinimapFrameForIndex(activeSlideIdx));
                        }}
                      />
                    ) : (
                      <CanvasSlide
                        project={activeProject}
                        variant={slide.variant}
                        width={256}
                        height={168}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

      </section>
    </section>
  );
}
