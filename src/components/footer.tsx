import { profile } from '@/lib/profile';
import styles from './footer.module.css';

export function Footer() {
  return (
    <footer className={`site-footer ${styles.footer}`}>
      <p className={styles.closing}>That's a wrap<span>.</span></p>
      <a className={styles.rewind} href="#top" aria-label="Back to top">
        <svg className={styles.ribbon} viewBox="0 0 900 230" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="footer-tape" x1="260" y1="45" x2="590" y2="200" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3158e7" />
              <stop offset=".35" stopColor="#7eacff" />
              <stop offset=".6" stopColor="#1b3cc1" />
              <stop offset="1" stopColor="#0b207d" />
            </linearGradient>
            <linearGradient id="footer-return" x1="568" y1="183" x2="611" y2="77" gradientUnits="userSpaceOnUse">
              <stop stopColor="#203cb1" />
              <stop offset=".5" stopColor="#3e75ff" />
              <stop offset="1" stopColor="#8bb8ff" />
            </linearGradient>
            <linearGradient id="footer-tab" x1="721" y1="34" x2="822" y2="158" gradientUnits="userSpaceOnUse">
              <stop stopColor="#e5f7a3" />
              <stop offset=".5" stopColor="#cbe452" />
              <stop offset="1" stopColor="#a9c52b" />
            </linearGradient>
          </defs>
          <g className={styles.tape}>
            <path d="M-30 151H287C406 151 380 43 503 43c123 0 175 137 63 137-111 0-132-87 4-87h210" stroke="#050c2440" strokeWidth="49" transform="translate(0 12)" />
            <path d="M-30 151H287C406 151 380 43 503 43c123 0 175 137 63 137-111 0-132-87 4-87h210" stroke="url(#footer-tape)" strokeWidth="43" />
            <path d="M-30 131H287C405 131 381 23 503 23" stroke="#a6caff" strokeOpacity=".6" strokeWidth="1.5" />
            <path d="M566 180c-111 0-132-87 4-87h210" stroke="#07113c" strokeWidth="47" />
            <path d="M566 180c-111 0-132-87 4-87h210" stroke="url(#footer-return)" strokeWidth="43" />
            <path d="M566 160c-80 0-92-46 4-46h210" stroke="#b9d4ff" strokeOpacity=".6" strokeWidth="1.5" />
            <path className={styles.stitch} d="M-30 151H287C406 151 380 43 503 43" stroke="#d7e5ff" strokeOpacity=".65" strokeWidth="2" strokeDasharray="1 17" />
          </g>
          <g className={styles.tab}>
            <path d="m719 37 125 11 12 117-125-10z" fill="#5b7019" />
            <path d="m719 28 125 11 12 117-125-10z" fill="url(#footer-tab)" stroke="#edffc0" strokeWidth="1.5" />
            <path d="m730 131 113 10" stroke="#8aa12c" />
            <path d="m772 103 0-43m-17 17 17-17 17 17" stroke="#1b2b13" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" transform="rotate(5 772 83)" />
            <circle cx="735" cy="43" r="2" fill="#6c8126" />
            <circle cx="830" cy="52" r="2" fill="#6c8126" />
          </g>
        </svg>
        <span className={styles.action}>Back to top <span aria-hidden="true">↗</span></span>
      </a>
      <small className={styles.credit}>© {new Date().getFullYear()} {profile.preferredName}</small>
    </footer>
  );
}
