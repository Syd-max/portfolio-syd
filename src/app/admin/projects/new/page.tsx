import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/supabase/server';
import { AdminNav } from '@/components/admin-nav';
import { ProjectForm } from '@/components/admin-forms';
export default async function NewProject() {
  if (!(await getAdmin())) redirect('/admin/login');
  return (
    <main id="main" className="inner-page admin-page">
      <AdminNav />
      <div className="admin-heading">
        <div>
          <p className="section-note">A new entry in the field notes</p>
          <h1>
            New project<span className="orange">.</span>
          </h1>
        </div>
      </div>
      <ProjectForm />
    </main>
  );
}
