import { notFound, redirect } from 'next/navigation';
import { getAdmin } from '@/lib/supabase/server';
import type { Project } from '@/lib/types';
import { AdminNav } from '@/components/admin-nav';
import { ProjectForm, DeleteProject } from '@/components/admin-forms';
export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login');
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data, error } = await admin.supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error('Could not load this project.');
  if (!data) notFound();
  const project = data as Project;
  return (
    <main id="main" className="inner-page admin-page">
      <AdminNav />
      <div className="admin-heading">
        <div>
          <p className="section-note">Make it yours</p>
          <h1>
            Edit project<span className="orange">.</span>
          </h1>
        </div>
      </div>
      <ProjectForm project={project} />
      <DeleteProject project={project} />
    </main>
  );
}
