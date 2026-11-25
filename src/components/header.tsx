'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Arrow } from './icons';
import styles from './portrait-hero.module.css';
const links = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/projects', 'Projects'],
  ['/contact', 'Contact'],
];
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const home = pathname === '/';
  return (
    <>
      <header className={`${styles.header} ${home ? '' : styles.innerHeader}`}>
        <Link
          href="/"
          className={styles.brand}
          aria-label="Syad home"
          onClick={() => setOpen(false)}
        >
          SYAD
        </Link>
        <button
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
          <span>{open ? '−' : '+'}</span>
        </button>
        <nav
          id="main-nav"
          className={`${styles.nav} ${open ? styles.navOpen : ''}`}
          aria-label="Main navigation"
        >
          {links.map(([href, label], index) => (
            <Link
              key={href}
              href={href}
              aria-current={
                (href === '/' ? pathname === '/' : pathname.startsWith(href)) ? 'page' : undefined
              }
              onClick={() => setOpen(false)}
            >
              {label}
              <sup aria-hidden="true">0{index + 1}</sup>
            </Link>
          ))}
        </nav>
        {!home && (
          <Link className={styles.headerContact} href="/contact">
            Let’s talk <Arrow diagonal />
          </Link>
        )}
      </header>
      {!home && <div className={styles.headerSpace} aria-hidden="true" />}
    </>
  );
}
