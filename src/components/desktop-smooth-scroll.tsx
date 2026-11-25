'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

export function DesktopSmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;

    const destroy = () => {
      lenis?.destroy();
      lenis = null;
    };

    const sync = () => {
      destroy();
      if (!desktop.matches || reducedMotion.matches) return;

      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        syncTouch: false,
        autoRaf: true,
        anchors: { offset: -30 },
        stopInertiaOnNavigate: true,
      });
    };

    desktop.addEventListener('change', sync);
    reducedMotion.addEventListener('change', sync);
    sync();

    return () => {
      destroy();
      desktop.removeEventListener('change', sync);
      reducedMotion.removeEventListener('change', sync);
    };
  }, [pathname]);

  return null;
}
