import styles from './working-toolkit.module.css';

const groups = [
  {
    key: 'data',
    title: 'Data',
    note: 'Find the pattern. Ask a better question.',
    skills: ['Data Analysis', 'SQL', 'MySQL', 'Machine Learning', 'Classification', 'Power BI'],
  },
  {
    key: 'programming',
    title: 'Programming',
    note: 'Different languages. More ways to solve it.',
    skills: ['Python', 'Java', 'JavaScript', 'PHP'],
  },
  {
    key: 'computational',
    title: 'Computational',
    note: 'The logic underneath the interface.',
    skills: ['Automata Theory', 'NFA / DFA / PDA', 'Algorithms', 'Comp. Thinking'],
  },
  {
    key: 'web',
    title: 'Web & tools',
    note: 'From the first sketch to the live site.',
    skills: ['Google Cloud', 'Apache / SSL', 'WordPress', 'Figma', 'GitHub'],
  },
] as const;

function ToolkitDrawing({ kind }: { kind: (typeof groups)[number]['key'] }) {
  return (
    <svg viewBox="0 0 260 126" fill="none" className={styles.drawing} aria-hidden="true">
      {kind === 'data' && (
        <>
          <path d="M20 104H240M20 104V17" stroke="currentColor" opacity=".3" />
          <path
            d="M37 92V73H61V92M80 92V52H104V92M123 92V61H147V92M166 92V31H190V92M209 92V16H233V92"
            fill="currentColor"
            opacity=".13"
          />
          <path d="m37 62 55-22 43 7 44-28 48-9" stroke="currentColor" strokeWidth="2" />
          {[
            ['37', '62'],
            ['92', '40'],
            ['135', '47'],
            ['179', '19'],
            ['227', '10'],
          ].map(([cx, cy]) => (
            <circle key={cx} cx={cx} cy={cy} r="3.5" fill="currentColor" />
          ))}
        </>
      )}
      {kind === 'programming' && (
        <>
          <path d="M29 19H231V108H29Z" stroke="currentColor" opacity=".25" />
          <path
            d="M29 39H231M42 29H44M51 29H53M60 29H62"
            stroke="currentColor"
            strokeLinecap="round"
            opacity=".5"
          />
          <path
            d="m87 57-19 17 19 17m86-34 19 17-19 17m-33-39-20 44"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="square"
          />
          <path d="M201 94H215" stroke="currentColor" strokeWidth="2" />
        </>
      )}
      {kind === 'computational' && (
        <>
          <path
            d="M17 64H42m-6-5 6 5-6 5M84 64H110m-6-5 6 5-6 5M153 64H180m-6-5 6 5-6 5M197 42C221 4 149 4 130 42"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <path d="m131 34-1 8 8-2" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="63" cy="64" r="21" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="132" cy="64" r="21" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="202" cy="64" r="21" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="202" cy="64" r="16" stroke="currentColor" opacity=".45" />
          <g fill="currentColor" fontFamily="monospace" fontSize="13" textAnchor="middle">
            <text x="63" y="69">
              q₀
            </text>
            <text x="132" y="69">
              q₁
            </text>
            <text x="202" y="69">
              q₂
            </text>
            <text x="98" y="54" fontSize="10">
              0
            </text>
            <text x="167" y="54" fontSize="10">
              1
            </text>
          </g>
        </>
      )}
      {kind === 'web' && (
        <>
          <path
            d="M30 23H188V105H30ZM30 42H188M40 33H53"
            stroke="currentColor"
            strokeWidth="1.3"
            opacity=".5"
          />
          <path d="M45 56H91V90H45Z" fill="currentColor" opacity=".13" />
          <path d="M105 59H168M105 70H160M105 81H141" stroke="currentColor" opacity=".6" />
          <circle
            cx="201"
            cy="76"
            r="30"
            fill="var(--card)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse cx="201" cy="76" rx="12" ry="30" stroke="currentColor" />
          <path d="M171 76H231M175 62H227M175 90H227" stroke="currentColor" />
          <path d="m69 100 6 19 4-7 8-2Z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

function ToolkitBackdrop() {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg className={styles.printMarks} viewBox="0 0 174 94" fill="none">
        <path d="M14 69V12H157M14 81V86H26M163 12H168V24" stroke="currentColor" />
        {Array.from({ length: 17 }, (_, i) => (
          <path
            key={i}
            d={`M${22 + i * 8} 12v${i % 4 === 0 ? 15 : 7}`}
            stroke="currentColor"
            opacity={i % 4 === 0 ? 0.8 : 0.45}
          />
        ))}
        <path
          d="M31 47H139M31 55H108"
          stroke="currentColor"
          strokeDasharray="1 6"
          strokeLinecap="round"
          opacity=".45"
        />
        <path d="M134 69h24m-12-12v24" stroke="currentColor" opacity=".6" />
      </svg>
      <svg className={styles.draftingAngle} viewBox="0 0 130 112" fill="none">
        <path d="M17 92 108 17V92ZM43 81 95 38V81Z" stroke="currentColor" strokeLinejoin="round" />
        <path
          d="m33 79 4 5m9-16 4 5m9-16 4 5m9-16 4 5m9-16 4 5M117 12v85M111 12h12M111 97h12"
          stroke="currentColor"
          opacity=".55"
        />
        <path
          d="M8 101H111"
          stroke="currentColor"
          strokeDasharray="1 5"
          strokeLinecap="round"
          opacity=".5"
        />
      </svg>
      <svg className={styles.paperclip} viewBox="0 0 150 90" fill="none">
        <path
          d="m37 49 58-27c28-13 43 19 17 32L56 80C22 96 2 49 32 35l60-28"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="m92 7 6-3c29-13 51 30 20 45L59 77C35 88 20 57 42 47l54-25c14-7 22 9 8 16L51 63"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="m126 72 13-3m-8 10 10-2"
          stroke="currentColor"
          strokeLinecap="round"
          opacity=".4"
        />
      </svg>
      <svg className={styles.proofPatch} viewBox="0 0 174 100" fill="none">
        <defs>
          <pattern id="toolkit-proof-dots" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r=".85" fill="currentColor" />
          </pattern>
        </defs>
        <path d="M12 10h108v61H12Z" fill="url(#toolkit-proof-dots)" opacity=".6" />
        <path
          d="M3 24V3H25m88 76h16V59M139 16v65m-4-65h8m-8 65h8"
          stroke="currentColor"
          opacity=".65"
        />
        <path d="M23 88c28-12 47 9 72-1s33 4 51-2" stroke="currentColor" strokeLinecap="round" />
      </svg>
      {['left', 'right'].map((side) => (
        <svg
          key={side}
          className={`${styles.edgeRule} ${side === 'right' ? styles.edgeRight : ''}`}
          viewBox="0 0 18 320"
          fill="none"
        >
          <path d="M2 3v314" stroke="currentColor" opacity=".32" />
          {Array.from({ length: 17 }, (_, i) => (
            <path
              key={i}
              d={`M2 ${8 + i * 19}h${i % 4 === 0 ? 13 : 6}`}
              stroke="currentColor"
              opacity={i % 4 === 0 ? 0.65 : 0.3}
            />
          ))}
        </svg>
      ))}
    </div>
  );
}

export function WorkingToolkit() {
  return (
    <section className={styles.section} id="toolkit" aria-labelledby="toolkit-heading">
      <div className={styles.stickyHeading}>
        <ToolkitBackdrop />
        <h2 id="toolkit-heading">
          Things I actually
          <br />
          work with.
        </h2>
        <p className={styles.introduction}>
          Tools, languages, and ways of thinking.
          <br />
          Here’s what I bring to the desk.
        </p>
      </div>
      <div className={styles.stream}>
        {groups.map((group) => (
          <div className={styles.row} key={group.key}>
            <article
              className={`${styles.card} ${styles[group.key] ?? ''}`}
              aria-labelledby={`toolkit-${group.key}`}
            >
              <span className={styles.paperTexture} aria-hidden="true" />
              <span className={styles.paperCrease} aria-hidden="true" />
              <span className={styles.paperFold} aria-hidden="true" />
              <span className={styles.staple} aria-hidden="true" />
              <header className={styles.cardHeader}>
                <h3 id={`toolkit-${group.key}`}>{group.title}</h3>
              </header>
              <ToolkitDrawing kind={group.key} />
              <ul className={styles.skills}>
                {group.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
              <p className={styles.cardNote}>{group.note}</p>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
