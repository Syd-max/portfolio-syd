import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProject, getProjects } from '@/lib/projects';
import { ProjectArt } from '@/components/project-art';
import { Arrow } from '@/components/icons';
import { screenshots } from '@/lib/screenshots';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).slug);
  return { title: p?.title || 'Project not found', description: p?.summary };
}
export default async function ProjectDetail({ params }: Props) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  const screenshot = screenshots[project.slug];
  const all = await getProjects();
  const next = all[(all.findIndex((p) => p.slug === project.slug) + 1) % all.length];
  return (
    <main id="main" className="inner-page detail-page">
      <Link className="text-link back-link" href="/projects">
        ← Back to projects
      </Link>
      <div className="detail-heading">
        <p className="section-note">{project.category}</p>
        <h1>
          {project.title}
          <span className="orange">.</span>
        </h1>
        <p>{project.summary}</p>
      </div>
      <div className="detail-art">
        <ProjectArt project={project} />
      </div>
      <section className="project-detail-body">
        <h2>Behind the build</h2>
        <div>
          <p className="project-description">{project.description}</p>
          {project.metrics && project.metrics.length > 0 && (
            <div className="project-links" style={{ marginBottom: 18 }}>
              {project.metrics.map((m) => (
                <div key={m.label} style={{ minWidth: 130 }}>
                  <p className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                    {m.label}
                  </p>
                  <strong style={{ fontSize: 22, letterSpacing: '-0.03em' }}>{m.value}</strong>
                </div>
              ))}
            </div>
          )}
          {project.technologies.length > 0 && (
            <>
              <h3>The toolkit</h3>
              <div className="technology-list">
                {project.technologies.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </>
          )}
          <div className="project-links">
            {project.live_url && (
              <a
                className="button button-primary"
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
              >
                {project.live_url.includes('figma.com')
                  ? 'Open in Figma'
                  : project.live_url.includes('youtu')
                    ? 'Watch on YouTube'
                    : 'Visit live site'}{' '}
                <Arrow diagonal />
              </a>
            )}
            {project.secondary_url && (
              <a
                className="button button-secondary"
                href={project.secondary_url.url}
                target="_blank"
                rel="noreferrer"
              >
                {project.secondary_url.label} <Arrow diagonal />
              </a>
            )}
            {project.github_url && (
              <a
                className="button button-secondary"
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
              >
                View on GitHub <Arrow diagonal />
              </a>
            )}
          </div>
          {!project.live_url && !project.github_url && (
            <p className="muted">
              Want to know more about this project? <Link href="/contact">Let’s talk.</Link>
            </p>
          )}
        </div>
      </section>
      {screenshot && (
        <figure className="project-screenshot">
          <figcaption>
            <span>A look at the real thing</span>
            <span>Public website / Captured November 2026</span>
          </figcaption>
          <img src={screenshot.src} alt={screenshot.alt} width={1280} height={840} loading="lazy" />
        </figure>
      )}
      {next && next.slug !== project.slug && (
        <Link className="next-project" href={`/projects/${next.slug}`}>
          <span>Keep exploring</span>
          <h2>{next.title}</h2>
          <Arrow diagonal />
        </Link>
      )}
    </main>
  );
}
