import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/supabase/server';
import type { Project } from '@/lib/types';
import { AdminNav } from '@/components/admin-nav';
import { Arrow } from '@/components/icons';
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  const { data, error } = await admin.supabase
    .from('projects')
    .select('*')
    .order('sort_order')
    .order('created_at', { ascending: false });
  if (error) throw new Error('Could not load your projects.');
  const projects = data as Project[];
  const search = await searchParams;
  return (
    <main id="main" className="inner-page admin-page">
      <AdminNav />
      <div className="admin-heading">
        <div>
          <p className="section-note">Your work, your space.</p>
          <h1>
            Hey, Syad<span className="orange">.</span>
          </h1>
          <p>Keep the portfolio as curious as you are.</p>
        </div>
        <Link className="button button-primary" href="/admin/projects/new">
          New project <span>+</span>
        </Link>
      </div>
      {search.saved && (
        <p className="form-success" role="status">
          Project saved. Published work is now visible on the portfolio.
        </p>
      )}
      {search.deleted && (
        <p className="form-success" role="status">
          Project deleted.
        </p>
      )}
      <div className="admin-stats">
        {[
          ['Total projects', projects.length],
          ['Published', projects.filter((p) => p.status === 'published').length],
          ['Drafts', projects.filter((p) => p.status === 'draft').length],
          ['Featured', projects.filter((p) => p.status === 'published' && p.featured).length],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <section className="admin-project-list">
        <div className="section-heading">
          <h2>Your projects</h2>
          <span className="muted">Select a project to edit</span>
        </div>
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/admin/projects/${project.id}`}
            className="admin-project-row"
          >
            <div>
              <h3>{project.title}</h3>
              <p>{project.category}</p>
            </div>
            <span className={`status-badge ${project.status}`}>{project.status}</span>
            <span className="row-featured">{project.featured ? 'Featured' : ''}</span>
            <Arrow diagonal />
          </Link>
        ))}
        {!projects.length && (
          <div className="empty-state">
            <p>Your next project starts here.</p>
            <Link className="text-link" href="/admin/projects/new">
              Create your first project ↗
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
