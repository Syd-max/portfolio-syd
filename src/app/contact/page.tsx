import type { Metadata } from 'next';
import { profile } from '@/lib/profile';
import { Asterisk, Arrow } from '@/components/icons';
import { ContactCopy } from '@/components/contact-copy';
export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Syad about web development, data, or an idea worth exploring.',
};
export default function Contact() {
  return (
    <main id="main" className="inner-page contact-page">
      <div className="contact-heading">
        <p className="section-note">
          <i className="status-dot" /> Good conversations start with hello.
        </p>
        <h1>
          Got an idea?
          <br />
          Let’s <em>connect.</em>
        </h1>
        <Asterisk />
      </div>
      <div className="contact-body">
        <p>
          A project to build, a question to explore, or just a good conversation. My inbox is a
          pretty good place to start.
        </p>
        <div className="email-block">
          <span>Send a little signal</span>
          <a href={`mailto:${profile.email}`} className="email-link">
            {profile.email}
            <Arrow diagonal />
          </a>
          <ContactCopy email={profile.email} />
        </div>
      </div>
      <div className="contact-links">
        <a href={profile.github} target="_blank" rel="noreferrer">
          <span>Code & experiments</span>
          <strong>GitHub</strong>
          <Arrow diagonal />
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">
          <span>The professional side</span>
          <strong>LinkedIn</strong>
          <Arrow diagonal />
        </a>
        <div>
          <span>Somewhere on Earth</span>
          <strong>Indonesia</strong>
          <span className="location-icon">◎</span>
        </div>
      </div>
      <p className="contact-signoff">
        No perfect pitch needed.
        <br />
        Just bring your curiosity.
      </p>
    </main>
  );
}
