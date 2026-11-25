'use client';
import { useState } from 'react';
import type { Project } from '@/lib/types';
import { ProjectCard } from './project-card';
export function ProjectFilter({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState('All work');
  const filters = ['All work', ...new Set(projects.map((p) => p.category))];
  const shown = filter === 'All work' ? projects : projects.filter((p) => p.category === filter);
  return (
    <>
      <div className="project-filters" role="group" aria-label="Filter projects">
        {filters.map((item) => (
          <button key={item} onClick={() => setFilter(item)} aria-pressed={filter === item}>
            {item}
            <span>
              {item === 'All work'
                ? projects.length
                : projects.filter((p) => p.category === item).length}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} projects shown
      </p>
      <div className="projects-grid">
        {shown.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
      {!shown.length && <p className="empty-state">New ideas are in the works. Check back soon.</p>}
    </>
  );
}
