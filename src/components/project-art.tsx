'use client';
import { useState } from 'react';
import type { Project } from '@/lib/types';
export function ProjectArt({ project }: { project: Project }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (project.image_url && failedUrl !== project.image_url)
    return (
      <div className="project-image">
        <img
          src={project.image_url}
          alt={`${project.title} project preview`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(project.image_url)}
        />
      </div>
    );
  const kind = project.slug === 'litera-smart-library'
    ? 'library'
    : project.slug === 'indscript-community'
      ? 'community'
      : project.slug === 'pride-industri-2026'
        ? 'event'
        : 'custom';
  return (
    <div className={`project-art art-${kind}`}>
      <span className="art-label">Project artwork / {project.category}</span>
      {kind === 'library' ? (
        <>
          <div className="book-orbit" />
          <div className="book-shape">
            <span>L</span>
            <i />
            <i />
            <i />
          </div>
          <div className="art-wordmark">
            LITERA<span>Open a new chapter.</span>
          </div>
        </>
      ) : kind === 'community' ? (
        <>
          <div className="community-shape">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="art-wordmark">
            indscript<span>People. Stories. Possibilities.</span>
          </div>
        </>
      ) : kind === 'event' ? (
        <>
          <div className="event-star">✳</div>
          <div className="art-wordmark">
            PRIDE<span>Industri / 2026</span>
          </div>
        </>
      ) : (
        <>
          <div className="book-orbit" />
          <div className="art-wordmark">
            {project.title}<span>{project.category}</span>
          </div>
        </>
      )}
      <span className="art-corner">by Syad ↗</span>
    </div>
  );
}
