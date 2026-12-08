import type { Metadata } from 'next';
import { getProjects } from '@/lib/projects';
import { ProjectsShowcase } from '@/components/projects-showcase';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Explore LITERA Smart Library, Indscript Community, PRIDE Industri 2026, REDIAL 5.0, and published work by Muhammad Irsyad Andika.',
};
export const dynamic = 'force-dynamic';
export default async function Projects() {
  const projects = await getProjects();
  return (
    <main id="main" className="projects-showcase-page">
      <ProjectsShowcase projects={projects} />
    </main>
  );
}
