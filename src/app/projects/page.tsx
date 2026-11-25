import type { Metadata } from 'next';
import { getProjects } from '@/lib/projects';
import { ProjectFilter } from '@/components/project-filter';
import { Asterisk } from '@/components/icons';
export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Explore LITERA Smart Library, Indscript Community, PRIDE Industri 2026, and published work by Muhammad Irsyad Andika.',
};
export const dynamic = 'force-dynamic';
export default async function Projects() {
  const projects = await getProjects();
  return (
    <main id="main" className="inner-page projects-page">
      <div className="page-heading">
        <p className="section-note">Ideas, turned into something real</p>
        <h1>
          A little code.
          <br />A lot of <em>curiosity.</em>
        </h1>
        <Asterisk />
        <p className="page-description">
          Websites, platforms, and practical experiments.
          <br />
          Here’s what I’ve been building.
        </p>
      </div>
      <ProjectFilter projects={projects} />
    </main>
  );
}
