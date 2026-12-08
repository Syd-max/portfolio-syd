'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import portrait from '@/assets/syad-book-portrait.jpg';
import studioPortrait from '@/assets/syad-portrait.jpg';
import { profile, skills } from '@/lib/profile';
import styles from './about-book.module.css';

type SectionKey = 'profile' | 'toolkit' | 'certifications';

type BookSpread = {
  chapter: string;
  section: SectionKey;
  renderLeft: (ctx: SpreadRenderCtx) => ReactNode;
  renderRight: (ctx: SpreadRenderCtx) => ReactNode;
};

type SpreadRenderCtx = {
  jumpTo: (idx: number) => void;
};

type IssuerKind = 'dicoding' | 'revou' | 'myedusolve' | 'unpam' | 'udemy' | 'aiesec' | 'yapan';

const ISSUER_LOGOS: Record<
  IssuerKind,
  { src: string; alt: string; bg: string; pad: number; round?: boolean; wide?: boolean }
> = {
  dicoding: {
    src: '/logos/issuers/dicoding.png',
    alt: 'Dicoding Indonesia',
    bg: '#1d2935',
    pad: 4,
  },
  revou: {
    src: '/logos/issuers/revou.svg',
    alt: 'RevoU',
    bg: 'transparent',
    pad: 0,
    round: true,
  },
  myedusolve: {
    src: '/logos/issuers/myedusolve.webp',
    alt: 'MyEduSolve',
    bg: '#1b2868',
    pad: 4,
    wide: true,
  },
  unpam: {
    src: '/logos/issuers/unpam.png',
    alt: 'Universitas Pamulang',
    bg: '#ffffff',
    pad: 2,
    round: true,
  },
  udemy: {
    src: '/logos/issuers/udemy.png',
    alt: 'Udemy',
    bg: '#ffffff',
    pad: 4,
  },
  aiesec: {
    src: '/logos/issuers/aiesec.png',
    alt: 'AIESEC in Indonesia',
    bg: '#ffffff',
    pad: 4,
  },
  yapan: {
    src: '/logos/issuers/yapan.png',
    alt: 'Yapan Indonesia Highschool',
    bg: '#ffffff',
    pad: 2,
    round: true,
  },
};

function IssuerBadge({ kind }: { kind: IssuerKind }) {
  const cfg = ISSUER_LOGOS[kind];
  return (
    <span
      className={`${styles.certIssuerBadge} ${cfg.wide ? styles.certIssuerBadgeWide : ''}`}
      style={{
        background: cfg.bg,
        padding: cfg.pad ? `${cfg.pad}px` : undefined,
        borderRadius: cfg.round ? '50%' : undefined,
        border: cfg.bg === 'transparent' ? 'none' : undefined,
      }}
      title={cfg.alt}
    >
      <img src={cfg.src} alt={cfg.alt} className={styles.certIssuerImg} />
    </span>
  );
}

const TOOLKIT_FULL = [
  {
    kicker: '04 / FRONTEND',
    title: 'For the browser.',
    desc: 'Crafting responsive, accessible interfaces with clean semantic structure, crisp typography, and smooth client interactions.',
    rows: [
      ['Core Web', 'HTML · CSS · JavaScript · PHP'],
      ['Frameworks', 'React · Next.js'],
      ['Design & CMS', 'WordPress · Figma'],
    ],
    chips: ['HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'WordPress'],
    plateTitle: 'Interface & Motion',
    plateFoot: 'From editorial layouts to WebGL shaders and interactive 3D surfaces.',
  },
  {
    kicker: '05 / SYSTEMS',
    title: 'Behind the scenes.',
    desc: 'Designing relational schemas, authentication flows, server hosting, and least-privilege policies so every app stays dependable.',
    rows: [
      ['Database', 'Supabase · SQL · MySQL'],
      ['Cloud & Host', 'Google Cloud · Apache / SSL · Vercel'],
      ['Contracts', 'REST APIs & Server Actions'],
    ],
    chips: ['Supabase', 'SQL', 'MySQL', 'REST APIs', 'Google Cloud', 'Apache / SSL'],
    plateTitle: 'Schema & Infra',
    plateFoot: 'Structured data flows backed by PostgreSQL RLS and hardened HTTPS.',
  },
  {
    kicker: '06 / DATA & CS',
    title: 'Thinking in data.',
    desc: 'Bridging Informatics Engineering theory with practical analytics, from algorithmic computation to data modeling and BI.',
    rows: [
      ['Data & ML', 'Python · Data Analysis · Classification · Power BI'],
      ['Languages', 'Python · Java · SQL'],
      ['Foundations', 'Algorithms · Automata (NFA / DFA / PDA)'],
    ],
    chips: ['Python', 'Java', 'Power BI', 'Machine Learning', 'SQL', 'Automata'],
    plateTitle: 'Signal & Logic',
    plateFoot: 'Aspiring data analyst turning raw relational tables into clear insight.',
  },
] as const;

const SPREADS: BookSpread[] = [
  {
    chapter: 'Contents',
    section: 'profile',
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.endpaperOrange}`}>
        <div className={styles.folioInlayBand} aria-hidden="true" />
        <div className={styles.folioFrame}>
          <div className={styles.folioHeader}>
            <span className={styles.endpaperTag}>PERSONAL DOSSIER</span>
            <span className={styles.endpaperTag}>EDITION · 2024 - 2026</span>
          </div>

          <div className={styles.folioCameoRow}>
            <div className={styles.folioCameoWrap}>
              <div className={styles.folioCameoFrame}>
                <img
                  src={studioPortrait.src}
                  alt="Portrait of Muhammad Irsyad Andika"
                  className={styles.folioCameoImg}
                />
              </div>
              <span className={styles.folioCameoCap}>FIG. 00 · AUTHOR</span>
            </div>
          </div>

          <div className={styles.folioTitleBlock}>
            <div className={styles.endpaperMark}>
              Muhammad
              <span className={styles.endpaperMarkSerif}>Irsyad</span>
              Andika
            </div>
            <div className={styles.folioSubRow}>
              <p className={styles.folioSub}>Informatics Engineering · Web &amp; Data Systems</p>
              <div className={styles.folioPaletteSwatches} aria-hidden="true">
                <span className={styles.folioSwatch} style={{ background: '#11173D', border: '1px solid rgba(255,255,255,0.28)' }} />
                <span className={styles.folioSwatch} style={{ background: '#2563EB' }} />
                <span className={styles.folioSwatch} style={{ background: '#CBE452' }} />
                <span className={styles.folioSwatch} style={{ background: '#F4F6FB' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    renderRight: ({ jumpTo }) => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>00 / INDEX</span>
          <h1 className={styles.contentsHeading}>Contents</h1>
        </div>
        <ul className={styles.contentsList}>
          {[
            { label: 'Hello, I’m Syad', page: '02', jump: 1 },
            { label: 'Curiosity as Default', page: '04', jump: 2 },
            { label: 'Experience & Study', page: '06', jump: 3 },
            { label: 'For the Browser', page: '08', jump: 4 },
            { label: 'Behind the Scenes', page: '10', jump: 5 },
            { label: 'Thinking in Data', page: '12', jump: 6 },
            { label: 'In the Toolkit', page: '14', jump: 7 },
            { label: 'Certifications (Data & AI)', page: '16', jump: 8, spacer: true },
            { label: 'Certifications (Leadership)', page: '18', jump: 9 },
          ].map((item) => (
            <li key={item.label}>
              <button
                type="button"
                className={`${styles.contentsItem} ${
                  item.spacer ? styles.contentsItemSpacerTop : ''
                }`}
                onClick={(event) => {
                  event.stopPropagation();
                  jumpTo(item.jump);
                }}
              >
                <span>{item.label}</span>
                <span>{item.page}</span>
              </button>
            </li>
          ))}
        </ul>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>01</span>
      </div>
    ),
  },
  {
    chapter: 'Hello, I’m Syad',
    section: 'profile',
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>01 / PROFILE</span>
          <h2 className={styles.specTitle}>Hello, I’m Syad.</h2>
          <p className={styles.specDesc}>
            I’m {profile.name}, an Informatics Engineering student at Universitas Pamulang’s Faculty
            of Computer Science, based in Indonesia.
          </p>
        </div>

        <p className={styles.midCallout}>
          Web development is where I build. Data analytics is where I’m growing.
        </p>

        <div className={styles.aboutList}>
          <div className={styles.aboutRow}>
            <strong>Full Name</strong>
            <span>{profile.name}</span>
          </div>
          <div className={styles.aboutRow}>
            <strong>Preferred</strong>
            <span>{profile.preferredName} / Syd-Max</span>
          </div>
          <div className={styles.aboutRow}>
            <strong>Discipline</strong>
            <span>Web Dev &amp; Data Analytics</span>
          </div>
          <div className={styles.aboutRow}>
            <strong>Location</strong>
            <span>Indonesia</span>
          </div>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumLeft}`}>02</span>
      </div>
    ),
    renderRight: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageKicker}>PORTRAIT · INDONESIA</div>
        <div className={styles.portraitFrame}>
          <img
            src={portrait.src}
            alt="Muhammad Irsyad Andika standing outdoors in a black and red jacket and glasses"
            className={styles.portraitImg}
          />
        </div>
        <div className={styles.portraitCaption}>Muhammad Irsyad Andika (Syad)</div>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>03</span>
      </div>
    ),
  },
  {
    chapter: 'Curiosity as Default',
    section: 'profile',
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>02 / PHILOSOPHY</span>
          <h2 className={styles.specTitle}>
            Curiosity is my
            <br />
            default setting.
          </h2>
          <p className={styles.specDesc}>
            I’m drawn to how technology turns an idea into something people can actually use, pairing
            thoughtful UI/UX with structured data workflows.
          </p>
        </div>

        <p className={styles.midCallout}>
          Always learning. Never “finished.” Better questions lead to sharper systems.
        </p>

        <div className={styles.specTable}>
          <div className={styles.specRow}>
            <span className={styles.specKey}>Approach</span>
            <span className={styles.specVal}>Learning by building real apps</span>
          </div>
          <div className={styles.specRow}>
            <span className={styles.specKey}>Craft</span>
            <span className={styles.specVal}>Interactive UI &amp; databases</span>
          </div>
          <div className={styles.specRow}>
            <span className={styles.specKey}>Curiosity</span>
            <span className={styles.specVal}>Data analytics &amp; emerging tech</span>
          </div>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumLeft}`}>04</span>
      </div>
    ),
    renderRight: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={`${styles.specimenPlate} ${styles.specimenPoster}`}>
          <span className={styles.specimenKicker}>Based in Indonesia</span>
          <div className={styles.specimenBig}>
            More
            <br />
            than
            <br />
            code.
          </div>
          <span className={styles.specimenFoot}>
            Building digital experiences, one idea at a time.
          </span>
        </div>
        <div className={styles.insetCaptionGroup}>
          <div className={styles.insetCaptionTitle}>Human Behind the Work</div>
          <p className={styles.insetCaptionBody}>
            Every build starts with understanding how people read, navigate, and interact, balancing
            visual clarity with dependable engineering.
          </p>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>05</span>
      </div>
    ),
  },
  {
    chapter: 'Experience & Study',
    section: 'profile',
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>03 / EXPERIENCE</span>
          <h2 className={styles.specTitle}>
            The journey
            <br />
            so far.
          </h2>
          <p className={styles.specDesc}>
            Developed event websites, landing pages, and interactive web applications as a Web
            Developer Intern at TactLink, working directly on database-driven systems.
          </p>
        </div>

        <p className={styles.midCallout}>
          Hands-on industry practice paired with formal Computer Science study.
        </p>

        <div className={styles.specTable}>
          <div className={styles.specRow}>
            <span className={styles.specKey}>Role</span>
            <span className={styles.specVal}>Web Developer Intern</span>
          </div>
          <div className={styles.specRow}>
            <span className={styles.specKey}>Company</span>
            <span className={styles.specVal}>TactLink</span>
          </div>
          <div className={styles.specRow}>
            <span className={styles.specKey}>Focus</span>
            <span className={styles.specVal}>Landing pages &amp; DB web apps</span>
          </div>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumLeft}`}>06</span>
      </div>
    ),
    renderRight: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={`${styles.specimenPlate} ${styles.specimenOrange}`}>
          <span className={styles.specimenKicker}>Education</span>
          <div className={styles.specimenBig}>
            S1 · Informatics
            <br />
            Engineering
          </div>
          <span className={styles.specimenFoot}>
            Universitas Pamulang · Faculty of Computer Science
          </span>
        </div>
        <div className={styles.insetCaptionGroup}>
          <div className={styles.insetCaptionTitle}>Academic Foundation</div>
          <p className={styles.insetCaptionBody}>
            Building computing fundamentals across algorithms, automata theory, relational databases,
            software architecture, and applied data analysis.
          </p>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>07</span>
      </div>
    ),
  },
  ...TOOLKIT_FULL.map((item, idx) => ({
    chapter: item.title.replace('.', ''),
    section: 'toolkit' as const,
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>{item.kicker}</span>
          <h2 className={styles.specTitle}>{item.title}</h2>
          <p className={styles.specDesc}>{item.desc}</p>
        </div>

        <div className={styles.specTable}>
          {item.rows.map(([k, v]) => (
            <div key={k} className={styles.specRow}>
              <span className={styles.specKey}>{k}</span>
              <span className={styles.specVal}>{v}</span>
            </div>
          ))}
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumLeft}`}>
          {String(8 + idx * 2).padStart(2, '0')}
        </span>
      </div>
    ),
    renderRight: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div
          className={`${styles.specimenPlate} ${
            idx === 1 ? styles.specimenPoster : styles.specimenLight
          }`}
        >
          <span className={styles.specimenKicker}>{item.kicker}</span>
          <div className={styles.specimenBig}>{item.plateTitle}</div>
          <div className={styles.specimenChips}>
            {item.chips.map((chip) => (
              <span key={chip} className={styles.specimenChip}>
                {chip}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.insetCaptionGroup}>
          <div className={styles.insetCaptionTitle}>{item.plateTitle}</div>
          <p className={styles.insetCaptionBody}>{item.plateFoot}</p>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>
          {String(9 + idx * 2).padStart(2, '0')}
        </span>
      </div>
    ),
  })),
  {
    chapter: 'In the Toolkit',
    section: 'toolkit',
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>07 / SUMMARY</span>
          <h2 className={styles.specTitle}>In the toolkit.</h2>
          <p className={styles.specDesc}>
            Everything used day-to-day, from Figma wireframes and VS Code to GitHub collaboration and
            Vercel production deployments.
          </p>
        </div>

        <div className={styles.aboutList}>
          {skills.map((group) => (
            <div key={group.title} className={styles.aboutRow}>
              <strong>{group.title}</strong>
              <span>{group.items.join(' · ')}</span>
            </div>
          ))}
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumLeft}`}>14</span>
      </div>
    ),
    renderRight: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.stackOverview}>
          {skills.map((group) => (
            <div key={group.title} className={styles.stackBox}>
              <div className={styles.stackBoxTitle}>{group.title}</div>
              <div className={styles.stackBoxItems}>{group.items.join(' · ')}</div>
            </div>
          ))}
        </div>
        <div className={styles.insetCaptionGroup}>
          <div className={styles.insetCaptionTitle}>Workflow &amp; Deployment</div>
          <p className={styles.insetCaptionBody}>
            Versioned cleanly on GitHub (@Syd-max), styled in Figma, and shipped via Vercel &amp;
            Google Cloud.
          </p>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>15</span>
      </div>
    ),
  },
  {
    chapter: 'Certifications · Data & AI',
    section: 'certifications',
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>08 / CREDENTIALS · DATA &amp; SQL</span>
          <h2 className={styles.specTitle}>Certifications.</h2>
          <p className={styles.specDesc}>
            Verified licenses in SQL, Microsoft Fabric Data Science, Analytics, and Applied AI.
          </p>
        </div>

        <p className={styles.midCallout}>
          10 LinkedIn verified credentials in Data, SQL, AI &amp; Leadership.
        </p>

        <div className={`${styles.certStack} ${styles.certStackTight}`}>
          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>
                  DICODING INDONESIA · AUG 2026 - AUG 2029
                </span>
                <div className={styles.certCardTitle}>
                  Belajar Dasar Structured Query Language (SQL)
                </div>
              </div>
              <IssuerBadge kind="dicoding" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>ID 6RPNO39N5X2M</span>
              <a
                href="https://www.dicoding.com/certificates/6RPNO39N5X2M"
                target="_blank"
                rel="noreferrer"
                className={styles.certCardLink}
                onClick={(e) => e.stopPropagation()}
              >
                Show credential ↗
              </a>
            </div>
          </div>

          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>
                  DICODING INDONESIA · JUN 2026 - JUN 2029
                </span>
                <div className={styles.certCardTitle}>
                  Belajar Penerapan Data Science dengan Microsoft Fabric
                </div>
              </div>
              <IssuerBadge kind="dicoding" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>ID KEXLQWKDYPG2</span>
              <a
                href="https://www.dicoding.com/certificates/KEXLQWKDYPG2"
                target="_blank"
                rel="noreferrer"
                className={styles.certCardLink}
                onClick={(e) => e.stopPropagation()}
              >
                Show credential ↗
              </a>
            </div>
          </div>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumLeft}`}>16</span>
      </div>
    ),
    renderRight: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <span className={styles.pageKicker}>REVOU &amp; MYEDUSOLVE</span>
        <div className={styles.certStack}>
          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>REVOU · ISSUED FEB 2026</span>
                <div className={styles.certCardTitle}>Intro to Data Analytics</div>
              </div>
              <IssuerBadge kind="revou" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>ID DAMC-230226-01-1-00028</span>
              <a
                href="https://drive.google.com/file/d/1caZj0MPJ1BBQ7A2RvqPn7bxUHIrC6-v-/view?usp=drivesdk"
                target="_blank"
                rel="noreferrer"
                className={styles.certCardLink}
                onClick={(e) => e.stopPropagation()}
              >
                Show credential ↗
              </a>
            </div>
          </div>

          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>REVOU · ISSUED FEB 2026</span>
                <div className={styles.certCardTitle}>
                  Intro to Applied AI, Analytics, and Automation
                </div>
              </div>
              <IssuerBadge kind="revou" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>ID MCAJ-250226-01-1-00063</span>
              <a
                href="https://drive.google.com/file/d/1gGYs9Hi-tZ7QC69htnj18fTRlPX3601W/view?usp=drivesdk"
                target="_blank"
                rel="noreferrer"
                className={styles.certCardLink}
                onClick={(e) => e.stopPropagation()}
              >
                Show credential ↗
              </a>
            </div>
          </div>

          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>MYEDUSOLVE · ISSUED JAN 2026</span>
                <div className={styles.certCardTitle}>
                  Generative AI: Konsep, Praktik, dan Etika Penggunaan
                </div>
              </div>
              <IssuerBadge kind="myedusolve" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>Verified Certificate</span>
              <a
                href="https://event.unpam.ac.id/api/generate-blangko/3e035747-db1f-4e2d-bcca-03edfcd9ca07"
                target="_blank"
                rel="noreferrer"
                className={styles.certCardLink}
                onClick={(e) => e.stopPropagation()}
              >
                Show credential ↗
              </a>
            </div>
          </div>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>17</span>
      </div>
    ),
  },
  {
    chapter: 'Certifications · Leadership',
    section: 'certifications',
    renderLeft: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <div className={styles.pageTopGroup}>
          <span className={styles.pageKicker}>09 / CREDENTIALS · STRATEGY</span>
          <h2 className={styles.specTitle}>Leadership &amp; Finance.</h2>
          <p className={styles.specDesc}>
            Complementary training in financial literacy, RapidMiner, consulting, and leadership.
          </p>
        </div>

        <p className={styles.midCallout}>
          Bridging technical execution with consulting and financial clarity.
        </p>

        <div className={`${styles.certStack} ${styles.certStackTight}`}>
          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>
                  DICODING INDONESIA · AUG 2026 - AUG 2029
                </span>
                <div className={styles.certCardTitle}>Introduction to Financial Literacy</div>
              </div>
              <IssuerBadge kind="dicoding" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>ID EYX4O1MYWXDL</span>
              <a
                href="https://www.dicoding.com/certificates/EYX4O1MYWXDL"
                target="_blank"
                rel="noreferrer"
                className={styles.certCardLink}
                onClick={(e) => e.stopPropagation()}
              >
                Show credential ↗
              </a>
            </div>
          </div>

          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>UNIVERSITAS PAMULANG · ISSUED JUN 2025</span>
                <div className={styles.certCardTitle}>
                  Pelatihan Analisis Data dengan Rapidminer
                </div>
              </div>
              <IssuerBadge kind="unpam" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>Data Analysis Workshop</span>
              <span className={styles.certCardId}>2025</span>
            </div>
          </div>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumLeft}`}>18</span>
      </div>
    ),
    renderRight: () => (
      <div className={`${styles.pageInner} ${styles.editorialPad}`}>
        <span className={styles.pageKicker}>UDEMY · AIESEC · LEADERSHIP</span>
        <div className={styles.certStack}>
          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>UDEMY · ISSUED JAN 2026</span>
                <div className={styles.certCardTitle}>
                  Management Consulting Skills Mastery (2026)
                </div>
              </div>
              <IssuerBadge kind="udemy" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>ID UC-a600000a-4fa8-4b14-a836-8521107e8320</span>
            </div>
          </div>

          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>AIESEC IN INDONESIA · ISSUED JAN 2025</span>
                <div className={styles.certCardTitle}>
                  AIESEC Future Leaders Program: Global Leadership Development
                </div>
              </div>
              <IssuerBadge kind="aiesec" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>ID 017/UPNVJ/AFL/CER/I/2025</span>
            </div>
          </div>

          <div className={styles.certCard}>
            <div className={styles.certCardMain}>
              <div className={styles.certCardText}>
                <span className={styles.certCardMeta}>
                  YAPAN INDONESIA HIGHSCHOOL · ISSUED NOV 2022
                </span>
                <div className={styles.certCardTitle}>Student Council Leadership Certificate</div>
              </div>
              <IssuerBadge kind="yapan" />
            </div>
            <div className={styles.certCardFoot}>
              <span className={styles.certCardId}>Student Council Leadership</span>
              <span className={styles.certCardId}>2022</span>
            </div>
          </div>
        </div>
        <span className={`${styles.pageNum} ${styles.pageNumRight}`}>19</span>
      </div>
    ),
  },
];

const RAIL_TRACK_RANGE = 182;
const RAIL_PROGRESS_STOPS = [0, 0.03, 0.14, 0.25, 0.5, 0.62, 0.72, 0.82, 0.96, 1];

function drawWoodDesk(canvas: HTMLCanvasElement, isDay: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  const base = ctx.createLinearGradient(0, 0, w, h);
  if (isDay) {
    base.addColorStop(0, '#eef2fa');
    base.addColorStop(0.45, '#e5ecf8');
    base.addColorStop(0.85, '#dce5f5');
    base.addColorStop(1, '#d2ddf0');
  } else {
    base.addColorStop(0, '#11173b');
    base.addColorStop(0.45, '#0e1330');
    base.addColorStop(0.8, '#0b0f26');
    base.addColorStop(1, '#070a1c');
  }
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 3) {
    const wave = Math.sin(y * 0.018) * 18;
    const alpha = (isDay ? 0.022 : 0.025) + (Math.sin(y * 0.09) + 1) * (isDay ? 0.02 : 0.024);
    ctx.strokeStyle = isDay
      ? y % 6 === 0
        ? `rgba(11, 15, 45, ${alpha.toFixed(3)})`
        : `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`
      : y % 6 === 0
        ? `rgba(3, 5, 16, ${(alpha * 1.2).toFixed(3)})`
        : `rgba(0, 87, 255, ${(alpha * 0.65).toFixed(3)})`;
    ctx.lineWidth = 1.5 + (y % 4) * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.3, y + wave, w * 0.7, y - wave * 0.7, w, y + ((y % 5) - 2));
    ctx.stroke();
  }
}

export function AboutBook() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDay, setIsDay] = useState(false);

  const [flipState, setFlipState] = useState<{
    active: boolean;
    forward: boolean;
    fromIdx: number;
    toIdx: number;
  }>({ active: false, forward: true, fromIdx: 0, toIdx: 0 });
  const [displayRightIdx, setDisplayRightIdx] = useState(0);
  const [displayLeftIdx, setDisplayLeftIdx] = useState(0);

  const woodCanvasRef = useRef<HTMLCanvasElement>(null);
  const bookRigRef = useRef<HTMLDivElement>(null);
  const bookSpreadRef = useRef<HTMLDivElement>(null);
  const flipSheetRef = useRef<HTMLDivElement>(null);
  const stripNodeRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const stripShadeFrontRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const stripShadeBackRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const leftTurnShadowRef = useRef<HTMLDivElement>(null);
  const rightTurnShadowRef = useRef<HTMLDivElement>(null);

  const isFlippingRef = useRef(false);
  const currentIdxRef = useRef(0);
  const flipRafRef = useRef(0);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeDragRef = useRef(false);

  // Pre-decode portrait & issuer logo assets so page flips never blank-flash images
  useEffect(() => {
    const urls = [portrait.src, studioPortrait.src, ...Object.values(ISSUER_LOGOS).map((l) => l.src)];
    urls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, []);

  useEffect(() => {
    currentIdxRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    const syncTheme = () => {
      setIsDay(document.documentElement.dataset.theme === 'day');
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (woodCanvasRef.current) {
      drawWoodDesk(woodCanvasRef.current, isDay);
    }
  }, [isDay]);

  useEffect(() => {
    return () => {
      window.cancelAnimationFrame(flipRafRef.current);
    };
  }, []);

  const flipToSpread = useCallback((targetIdx: number) => {
    const fromIdx = currentIdxRef.current;
    if (isFlippingRef.current || targetIdx === fromIdx) return;
    if (targetIdx < 0 || targetIdx >= SPREADS.length) return;

    isFlippingRef.current = true;
    const goingForward = targetIdx > fromIdx;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setDisplayLeftIdx(goingForward ? fromIdx : targetIdx);
    setDisplayRightIdx(goingForward ? targetIdx : fromIdx);

    if (reducedMotion) {
      currentIdxRef.current = targetIdx;
      setCurrentIndex(targetIdx);
      setDisplayLeftIdx(targetIdx);
      setDisplayRightIdx(targetIdx);
      isFlippingRef.current = false;
      return;
    }

    setFlipState({
      active: true,
      forward: goingForward,
      fromIdx,
      toIdx: targetIdx,
    });

    const duration = 840;
    let animStarted = false;
    let startTime = 0;

    const clearFlipOverlays = () => {
      if (leftTurnShadowRef.current) leftTurnShadowRef.current.style.opacity = '0';
      if (rightTurnShadowRef.current) rightTurnShadowRef.current.style.opacity = '0';
      if (bookRigRef.current) bookRigRef.current.style.transform = '';
    };

    const animateFlip = (now: number) => {
      if (!animStarted) {
        animStarted = true;
        startTime = now;
      }
      const t = Math.min(1, (now - startTime) / duration);
      const easeInOut = (u: number) =>
        u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const ease = easeInOut(t);
      const bell = Math.sin(ease * Math.PI);
      const dir = goingForward ? -1 : 1;

      const lags = [0, 0.055, 0.11, 0.165];
      const span = 1 - lags[3];
      const worldAngles = lags.map((lag) => {
        const localT = Math.max(0, Math.min(1, (t - lag) / span));
        return dir * 180 * easeInOut(localT);
      });
      const angles = [
        worldAngles[0],
        worldAngles[1] - worldAngles[0],
        worldAngles[2] - worldAngles[1],
        worldAngles[3] - worldAngles[2],
      ];

      const cornerPeelX = bell * 0.8;

      if (flipSheetRef.current) {
        flipSheetRef.current.style.transform = `translateZ(0.8px) rotateX(${cornerPeelX.toFixed(2)}deg)`;
      }

      for (let i = 0; i < 4; i++) {
        const node = stripNodeRefs.current[i];
        if (node) {
          node.style.transform = `rotateY(${angles[i].toFixed(2)}deg)`;
        }
        const sf = stripShadeFrontRefs.current[i];
        if (sf) {
          sf.style.opacity = (bell * 0.44).toFixed(2);
        }
        const sb = stripShadeBackRefs.current[i];
        if (sb) {
          sb.style.opacity = (bell * 0.44).toFixed(2);
        }
      }

      if (bookRigRef.current) {
        const bookRockY = dir * 1.4 * bell;
        const bookRockX = 12 + bell * 1.6;
        bookRigRef.current.style.transform = `translateY(${(-6 - bell * 2.5).toFixed(1)}px) rotateX(${bookRockX.toFixed(2)}deg) rotateY(${bookRockY.toFixed(2)}deg)`;
      }

      // Bidirectional symmetric cast shadows:
      // - lifting side starts at 0, peaks softly while leaf rises (~0.39), fades cleanly by 0.78
      // - landing side fades in gently from 0.22, peaks (~0.61) as leaf closes over it, reaches 0 at 1.0
      const earlyCast = Math.sin(Math.min(1, Math.max(0, ease / 0.78)) * Math.PI) * 0.46;
      const lateCast = Math.sin(Math.min(1, Math.max(0, (ease - 0.22) / 0.78)) * Math.PI) * 0.46;

      if (leftTurnShadowRef.current) {
        const leftShadow = goingForward ? lateCast : earlyCast;
        leftTurnShadowRef.current.style.opacity = leftShadow.toFixed(2);
      }
      if (rightTurnShadowRef.current) {
        const rightShadow = goingForward ? earlyCast : lateCast;
        rightTurnShadowRef.current.style.opacity = rightShadow.toFixed(2);
      }

      if (t < 1) {
        flipRafRef.current = window.requestAnimationFrame(animateFlip);
      } else {
        currentIdxRef.current = targetIdx;
        setCurrentIndex(targetIdx);
        setDisplayLeftIdx(targetIdx);
        setDisplayRightIdx(targetIdx);
        setFlipState({ active: false, forward: true, fromIdx: targetIdx, toIdx: targetIdx });
        clearFlipOverlays();
        isFlippingRef.current = false;
      }
    };

    currentIdxRef.current = targetIdx;
    setCurrentIndex(targetIdx);
    flipRafRef.current = window.requestAnimationFrame(animateFlip);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        flipToSpread(currentIdxRef.current + 1);
      } else if (event.key === 'ArrowLeft') {
        flipToSpread(currentIdxRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flipToSpread]);

  useEffect(() => {
    const onPointerUp = () => {
      dragStartRef.current = null;
      if (didSwipeDragRef.current) {
        window.setTimeout(() => {
          didSwipeDragRef.current = false;
        }, 80);
      }
    };
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const handleSpreadPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isFlippingRef.current) return;
    const target = event.target as HTMLElement;
    if (target.closest('button') || target.closest('a') || target.closest('[role="button"]')) {
      return;
    }
    didSwipeDragRef.current = false;
    dragStartRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleSpreadPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
      didSwipeDragRef.current = true;
      dragStartRef.current = null;
      flipToSpread(dx < 0 ? currentIdxRef.current + 1 : currentIdxRef.current - 1);
    }
  };

  const handleSpreadPointerLeave = () => {
    dragStartRef.current = null;
  };

  const renderCtx: SpreadRenderCtx = useMemo(
    () => ({
      jumpTo: (idx: number) => flipToSpread(idx),
    }),
    [flipToSpread],
  );

  const activeSpread = SPREADS[currentIndex];
  const leftSpread = SPREADS[displayLeftIdx];
  const rightSpread = SPREADS[displayRightIdx];

  const flipFrontContent = flipState.active
    ? flipState.forward
      ? SPREADS[flipState.fromIdx].renderRight(renderCtx)
      : SPREADS[flipState.fromIdx].renderLeft(renderCtx)
    : null;

  const flipBackContent = flipState.active
    ? flipState.forward
      ? SPREADS[flipState.toIdx].renderLeft(renderCtx)
      : SPREADS[flipState.toIdx].renderRight(renderCtx)
    : null;

  const progress = RAIL_PROGRESS_STOPS[currentIndex] ?? currentIndex / (SPREADS.length - 1);

  const renderCurvedStripChain = (idx: number): ReactNode => {
    const forward = flipState.forward;
    const frontLeftPct = forward ? -idx * 100 : -(3 - idx) * 100;
    const backLeftPct = forward ? -(3 - idx) * 100 : -idx * 100;
    const posClass =
      idx === 0
        ? styles.flipStripRoot
        : forward
          ? styles.flipStripChildNext
          : styles.flipStripChildPrev;

    return (
      <div
        key={idx}
        ref={(el) => {
          stripNodeRefs.current[idx] = el;
        }}
        className={`${styles.flipStripNode} ${posClass}`}
        style={{ transform: 'rotateY(0deg)' }}
      >
        <div className={`${styles.flipStripFace} ${styles.flipStripFront}`}>
          <div
            className={`${styles.flipStripPageWrap} ${
              forward ? styles.flipSideRight : styles.flipSideLeft
            }`}
            style={{ left: `${frontLeftPct}%` }}
          >
            {flipFrontContent}
            <div
              className={forward ? styles.flipSpineCreaseLeft : styles.flipSpineCreaseRight}
              aria-hidden="true"
            />
            <div
              ref={(el) => {
                stripShadeFrontRefs.current[idx] = el;
              }}
              className={`${styles.flipLightingFull} ${
                forward ? styles.flipLightingSpineLeft : styles.flipLightingSpineRight
              }`}
            />
          </div>
        </div>
        <div className={`${styles.flipStripFace} ${styles.flipStripBack}`}>
          <div
            className={`${styles.flipStripPageWrap} ${
              forward ? styles.flipSideLeft : styles.flipSideRight
            }`}
            style={{ left: `${backLeftPct}%` }}
          >
            {flipBackContent}
            <div
              className={forward ? styles.flipSpineCreaseRight : styles.flipSpineCreaseLeft}
              aria-hidden="true"
            />
            <div
              ref={(el) => {
                stripShadeBackRefs.current[idx] = el;
              }}
              className={`${styles.flipLightingFull} ${
                forward ? styles.flipLightingSpineRight : styles.flipLightingSpineLeft
              }`}
            />
          </div>
        </div>
        {idx < 3 && renderCurvedStripChain(idx + 1)}
      </div>
    );
  };

  return (
    <div className={styles.deskStage}>
      <canvas
        ref={woodCanvasRef}
        className={styles.woodCanvas}
        width={1600}
        height={1000}
        aria-hidden="true"
      />
      <div className={styles.deskVignette} aria-hidden="true" />
      <svg
        viewBox="0 0 360 320"
        fill="currentColor"
        className={styles.deskBotanicalShadow}
        aria-hidden="true"
      >
        <path d="M-12,-10 C42,38 92,72 178,108 C142,102 104,108 74,132 C108,128 148,142 186,184 C144,166 104,168 68,186 C104,196 142,226 162,270 C118,236 74,214 26,210 C58,232 80,266 86,304 C44,258 10,214 -16,184 Z" />
        <path d="M68,26 C116,12 172,22 238,58 C196,58 158,72 126,96 C168,86 218,98 274,136 C214,126 164,132 120,152 Z" />
      </svg>
      <div className={styles.deskBlotter} aria-hidden="true" />

      {/* 3D OPEN PERSONAL BOOK ASSEMBLY */}
      <div ref={bookRigRef} className={styles.bookRig}>
        <div className={styles.bookShadow} aria-hidden="true" />
        <div className={styles.bookmarkRibbon} aria-hidden="true" />
        <div className={styles.bookHardcover} aria-hidden="true" />
        <div className={`${styles.pageStackRim} ${styles.pageStackRimLeft}`} aria-hidden="true" />
        <div className={`${styles.pageStackRim} ${styles.pageStackRimRight}`} aria-hidden="true" />

        <div
          ref={bookSpreadRef}
          className={styles.bookSpread}
          onDragStart={(event) => event.preventDefault()}
          onPointerDown={handleSpreadPointerDown}
          onPointerMove={handleSpreadPointerMove}
          onPointerLeave={handleSpreadPointerLeave}
        >
          <div
            className={`${styles.bookPage} ${styles.leftPage}`}
            title="Klik atau geser untuk halaman sebelumnya"
            onClick={() => {
              if (didSwipeDragRef.current) return;
              flipToSpread(currentIndex - 1);
            }}
          >
            {leftSpread.renderLeft(renderCtx)}
            <div
              ref={leftTurnShadowRef}
              className={`${styles.pageTurnShadow} ${styles.pageTurnShadowLeft}`}
              aria-hidden="true"
            />
          </div>

          <div
            className={`${styles.bookPage} ${styles.rightPage}`}
            title="Klik atau geser untuk halaman berikutnya"
            onClick={() => {
              if (didSwipeDragRef.current) return;
              flipToSpread(currentIndex + 1);
            }}
          >
            {rightSpread.renderRight(renderCtx)}
            <div
              ref={rightTurnShadowRef}
              className={`${styles.pageTurnShadow} ${styles.pageTurnShadowRight}`}
              aria-hidden="true"
            />
          </div>

          <div className={styles.spineGutter} aria-hidden="true" />

          {/* 3D Flexible 4-Strip Curved Paper Layer */}
          {flipState.active && (
            <div
              ref={flipSheetRef}
              className={`${styles.flipSheet} ${
                flipState.forward ? styles.flipNext : styles.flipPrev
              }`}
              style={{ transform: 'translateZ(0.8px) rotateX(0deg)' }}
              aria-hidden="true"
            >
              {renderCurvedStripChain(0)}
            </div>
          )}
        </div>
      </div>

      {/* Bottom-Center Spread Navigation */}
      <div className={styles.bottomNavWrap}>
        <div className={styles.navPillGroup}>
          <button
            type="button"
            className={styles.navArrowBtn}
            aria-label="Previous Spread"
            disabled={currentIndex === 0}
            onClick={() => flipToSpread(currentIndex - 1)}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <div className={styles.navChapterPill}>{activeSpread.chapter}</div>
          <button
            type="button"
            className={styles.navArrowBtn}
            aria-label="Next Spread"
            disabled={currentIndex === SPREADS.length - 1}
            onClick={() => flipToSpread(currentIndex + 1)}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Right-Side Vertical Progress Rail */}
      <aside className={styles.rightRail} aria-label="Book sections">
        <div className={styles.railTrack} aria-hidden="true">
          <div
            className={styles.railProgressDot}
            style={{ top: `${(progress * RAIL_TRACK_RANGE).toFixed(1)}px` }}
          />
        </div>
        <button
          type="button"
          className={`${styles.railLink} ${
            activeSpread.section === 'profile' ? styles.active : ''
          }`}
          onClick={() => flipToSpread(1)}
        >
          <span>Profile</span>
          <span className={styles.railDot} />
        </button>
        <button
          type="button"
          className={`${styles.railLink} ${
            activeSpread.section === 'toolkit' ? styles.active : ''
          }`}
          onClick={() => flipToSpread(4)}
        >
          <span>Toolkit</span>
          <span className={styles.railDot} />
        </button>
        <button
          type="button"
          className={`${styles.railLink} ${
            activeSpread.section === 'certifications' ? styles.active : ''
          }`}
          onClick={() => flipToSpread(8)}
        >
          <span>Credentials</span>
          <span className={styles.railDot} />
        </button>
      </aside>
    </div>
  );
}
