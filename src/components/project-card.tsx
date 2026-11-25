import Link from 'next/link';
import type { Project } from '@/lib/types';
import { ProjectArt } from './project-art';
import { Arrow } from './icons';
export function ProjectCard({
  project,
  featured = false,
}: {
  project: Project;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className={`project-card${featured ? ' project-featured' : ''}`}
    >
      <div className="project-visual">
        <ProjectArt project={project} />
        <span className="project-open">
          <Arrow diagonal />
        </span>
      </div>
      <div className="project-info">
        <div>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
        </div>
        <span className="project-category">{project.category}</span>
      </div>
    </Link>
  );
}
