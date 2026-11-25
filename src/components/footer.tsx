import Link from 'next/link';
import { profile } from '@/lib/profile';
import { Arrow } from './icons';
import { ContactTicket } from './contact-ticket';
import styles from './footer.module.css';
export function Footer() {
  return (
    <footer className={`site-footer ${styles.footer}`}>
      <div className={styles.directory}>
        <div className={styles.contact}>
          <h2>Have something in mind?</h2>
          <ContactTicket email={profile.email} />
        </div>
        <nav className={styles.linkColumn} aria-labelledby="footer-explore">
          <h3 id="footer-explore">Explore</h3>
          <Link href="/">Home</Link>
          <Link href="/about">About</Link>
          <Link href="/projects">Projects</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <nav className={styles.linkColumn} aria-labelledby="footer-connect">
          <h3 id="footer-connect">Connect</h3>
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub <Arrow diagonal />
          </a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <Arrow diagonal />
          </a>
          <a href={`mailto:${profile.email}`}>
            Email <Arrow diagonal />
          </a>
        </nav>
      </div>
      <div className={styles.bottom}>
        <div className={styles.signature}>
          <p>© {new Date().getFullYear()} Syad</p>
          <span>Made with curiosity. Built in Indonesia.</span>
        </div>
        <svg className={styles.postmark} viewBox="0 0 180 110" fill="none" aria-hidden="true">
          <defs>
            <pattern id="footer-postmark-dots" width="5" height="5" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r=".85" fill="currentColor" />
            </pattern>
          </defs>
          <path d="m14 54 148-43-43 89-38-30-32 21 5-24Z" fill="url(#footer-postmark-dots)" />
          <path
            d="m54 67 108-56-81 59 38 30M49 91l32-21"
            stroke="currentColor"
            strokeWidth=".7"
            opacity=".4"
          />
          <path d="M4 90h18M7 99h26" stroke="currentColor" strokeWidth=".7" opacity=".55" />
        </svg>
        <a className={styles.toTop} href="#top">
          Back to top <Arrow />
        </a>
      </div>
    </footer>
  );
}
