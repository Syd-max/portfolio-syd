'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import portrait from '@/assets/syad-portrait.jpg';
import { Arrow } from './icons';
import { attachLiquidPortrait } from '@/lib/liquid-portrait';
import styles from './portrait-hero.module.css';

export function PortraitHero() {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (stageRef.current && canvasRef.current) {
      return attachLiquidPortrait(stageRef.current, canvasRef.current);
    }
  }, []);

  return (
    <section ref={stageRef} className={styles.hero} aria-label="Introducing Syad">
      <div className={styles.photography}>
        <Image
          src={portrait}
          alt=""
          fill
          loading="eager"
          sizes="100vw"
          className={styles.backdrop}
        />
        <Image
          src={portrait}
          alt="Muhammad Irsyad Andika, wearing glasses and a black leather jacket"
          loading="eager"
          fetchPriority="high"
          sizes="(max-width: 640px) 160vw, 90vw"
          className={styles.photo}
        />
      </div>
      <div className={styles.atmosphere} aria-hidden="true" />
      <canvas ref={canvasRef} className={styles.liquid} aria-hidden="true" />
      <div className={styles.pitch}>
        <p>
          Informatics student.
          <br />
          Web developer.
          <br />A curious mind, always building.
        </p>
        <Link className={styles.explore} href="/projects">
          Explore my work <Arrow diagonal />
        </Link>
      </div>
      <div className={styles.crosshairs} aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <i key={index} />
        ))}
      </div>
      <div className={styles.interests}>
        <span>01 / What I’m into</span>
        <p>
          Web development
          <br />
          Data analytics
          <br />
          Creative thinking
        </p>
      </div>
      <div className={styles.ruler}>
        <span>© 2026</span>
        <div aria-hidden="true">
          {Array.from({ length: 13 }, (_, index) => (
            <i key={index} />
          ))}
        </div>
        <span>Indonesia</span>
      </div>
      <div className={styles.titleWrap}>
        <p>Building digital experiences, one idea at a time.</p>
        <h1 aria-label="Syd-Max, Muhammad Irsyad Andika">Syd-Max</h1>
      </div>
    </section>
  );
}
