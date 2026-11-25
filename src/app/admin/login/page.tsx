import { redirect } from 'next/navigation';
import { configured, getAdmin } from '@/lib/supabase/server';
import { LoginForm } from '@/components/admin-forms';
import { Asterisk } from '@/components/icons';
export default async function Login() {
  if (await getAdmin()) redirect('/admin');
  const enabled = configured();
  return (
    <main id="main" className="inner-page login-page">
      <div>
        <p className="section-note">Private / Owner access</p>
        <h1>
          The control
          <br />
          <em>room.</em>
        </h1>
        <p>A little space to manage what you put out into the world.</p>
        <Asterisk />
      </div>
      <div className="login-panel">
        <h2>Welcome back, Syad.</h2>
        <p>Sign in to manage your projects.</p>
        {!enabled && (
          <aside className="setup-notice">
            <strong>The studio isn’t connected yet.</strong>
            <p>
              Add your Supabase environment variables, run the included migration, and grant your
              account owner access. The README walks through each step. Sign-in stays disabled until
              connected.
            </p>
          </aside>
        )}
        <LoginForm enabled={enabled} />
      </div>
    </main>
  );
}
