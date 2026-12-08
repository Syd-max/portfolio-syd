import type { Metadata } from 'next';
import { profile } from '@/lib/profile';
import { ContactRibbonHero } from '@/components/contact-ribbon';
import { ContactWorkspace } from '@/components/contact-workspace';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Syad about web development, data, or an idea worth exploring.',
};

export default function Contact() {
  return (
    <main id="main" className="inner-page contact-page">
      <ContactRibbonHero />

      <section id="contact-channels" className="contact-stage">
        <ContactWorkspace
          email={profile.email}
          github={profile.github}
          linkedin={profile.linkedin}
        />
      </section>
    </main>
  );
}
