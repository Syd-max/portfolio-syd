import type { Metadata } from 'next';
import Link from 'next/link';
import { Asterisk, Arrow } from '@/components/icons';
import { skills } from '@/lib/profile';
export const metadata: Metadata = { title: 'About' };
export default function About() {
  return (
    <main id="main" className="inner-page about-page">
      <div className="page-heading">
        <p className="section-note">The human behind the work</p>
        <h1>
          Curiosity is
          <br />
          my <em>default setting.</em>
        </h1>
        <Asterisk />
      </div>
      <section className="about-intro">
        <div className="identity-poster">
          <span>Based in Indonesia</span>
          <div>
            More
            <br />
            than
            <br />
            <em>code.</em>
          </div>
          <Asterisk />
          <span>Muhammad Irsyad Andika / Syad</span>
        </div>
        <div className="about-story">
          <p className="intro-kicker">Hey, I’m Syad.</p>
          <h2>
            I build for the web.
            <br />I think about what’s next.
          </h2>
          <p>
            I’m Muhammad Irsyad Andika, an Informatics Engineering student at Universitas Pamulang’s
            Faculty of Computer Science.
          </p>
          <p>
            I’m drawn to the way technology turns an idea into something people can actually use.
            That’s taken me from landing pages and event websites to interactive applications and
            database-driven systems.
          </p>
          <p>
            Web development is where I build. Data analytics is where I’m growing. UI/UX and
            emerging technologies keep me asking better questions.
          </p>
          <Link className="text-link" href="/projects">
            See that curiosity in action <Arrow diagonal />
          </Link>
        </div>
      </section>
      <section className="experience-section">
        <div>
          <p className="section-note">Learning by doing</p>
          <h2>
            The journey
            <br />
            so far<span className="orange">.</span>
          </h2>
        </div>
        <div className="experience-list">
          <article>
            <span className="experience-type">Experience</span>
            <h3>Web Developer Intern</h3>
            <p className="experience-place">TactLink</p>
            <p>
              Developed event websites, landing pages, and interactive web applications. Worked on
              real-world digital projects and database-driven systems.
            </p>
          </article>
          <article>
            <span className="experience-type">Education</span>
            <h3>S1 · Informatics Engineering</h3>
            <p className="experience-place">Universitas Pamulang</p>
            <p>
              Faculty of Computer Science. Building a foundation in computing while exploring web
              development, data analysis, and practical applications.
            </p>
          </article>
        </div>
      </section>
      <section className="skills-section">
        <div className="section-heading">
          <div>
            <p className="section-note">Tools I’ve worked with</p>
            <h2>
              My working toolkit<span className="orange">.</span>
            </h2>
          </div>
          <p>
            Always learning.
            <br />
            Never “finished.”
          </p>
        </div>
        <div className="skills-grid">
          {skills.map((group) => (
            <article key={group.title}>
              <h3>{group.title}</h3>
              <div>
                {group.items.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
