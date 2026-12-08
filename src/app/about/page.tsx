import type { Metadata } from 'next';
import { AboutBook } from '@/components/about-book';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Interactive 3D portfolio book for Muhammad Irsyad Andika (Syad): story, TactLink experience, Universitas Pamulang, toolkit, and certifications.',
};

export default function About() {
  return (
    <main id="main" className="about-book-page">
      <AboutBook />
    </main>
  );
}
