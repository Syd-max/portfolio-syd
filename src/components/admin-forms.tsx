'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { login, saveProject, deleteProject } from '@/app/admin/actions';
import type { Project } from '@/lib/types';
export function LoginForm({ enabled }: { enabled: boolean }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="admin-form">
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          disabled={!enabled}
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={256}
          disabled={!enabled}
        />
      </label>
      {state.error && (
        <p role="alert" className="form-error">
          {state.error}
        </p>
      )}
      <button className="button button-primary" disabled={pending || !enabled}>
        {pending ? 'Signing in…' : 'Sign in to your studio ↗'}
      </button>
      <p className="form-help">Owner access only. New accounts cannot register here.</p>
    </form>
  );
}
export function ProjectForm({ project }: { project?: Project }) {
  const [state, action, pending] = useActionState(saveProject, {});
  const [slug, setSlug] = useState(project?.slug || '');
  const [slugEdited, setSlugEdited] = useState(Boolean(project));
  return (
    <form action={action} className="admin-form project-form">
      <input type="hidden" name="id" value={project?.id || ''} />
      <div className="form-grid">
        <label>
          Project title
          <input
            name="title"
            defaultValue={project?.title}
            required
            minLength={2}
            maxLength={100}
            onChange={(e) => {
              if (!slugEdited)
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, ''),
                );
            }}
          />
        </label>
        <label>
          URL slug
          <input
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(e.target.value);
            }}
            required
            minLength={2}
            maxLength={100}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
          />
          <span className="form-help">/projects/{slug || 'your-project'}</span>
        </label>
      </div>
      <label>
        Short description
        <input
          name="summary"
          defaultValue={project?.summary}
          required
          minLength={5}
          maxLength={240}
        />
      </label>
      <label>
        Project story
        <textarea
          data-lenis-prevent
          name="description"
          defaultValue={project?.description}
          rows={7}
          required
          minLength={10}
          maxLength={10000}
        />
        <span className="form-help">
          Plain text. Tell the real story: context, your contribution, and what the project does.
        </span>
      </label>
      <div className="form-grid">
        <label>
          Category
          <input
            name="category"
            defaultValue={project?.category || 'Web application'}
            list="categories"
            required
            minLength={2}
            maxLength={60}
          />
          <datalist id="categories">
            <option>Web application</option>
            <option>Community</option>
            <option>Event website</option>
            <option>Data analytics</option>
          </datalist>
        </label>
        <label>
          Technologies
          <input
            name="technologies"
            defaultValue={project?.technologies.join(', ')}
            maxLength={600}
            placeholder="e.g. React, Supabase, SQL"
          />
          <span className="form-help">
            Comma-separated. Only include technologies actually used.
          </span>
        </label>
      </div>
      <div className="form-grid">
        <label>
          GitHub URL
          <input
            name="github_url"
            type="url"
            defaultValue={project?.github_url || ''}
            placeholder="https://github.com/…"
            maxLength={2048}
          />
        </label>
        <label>
          Live demo URL
          <input
            name="live_url"
            type="url"
            defaultValue={project?.live_url || ''}
            placeholder="https://…"
            maxLength={2048}
          />
        </label>
      </div>
      <fieldset>
        <legend>Project thumbnail</legend>
        <label>
          Image URL
          <input
            name="image_url"
            type="url"
            defaultValue={project?.image_url || ''}
            placeholder="https://…"
            maxLength={2048}
          />
        </label>
        <label>
          Or upload an image
          <input name="thumbnail" type="file" accept="image/png,image/jpeg,image/webp" />
          <span className="form-help">
            PNG, JPEG, or WebP, up to 4 MB. An upload takes priority over the URL. Leave both empty
            for project artwork.
          </span>
        </label>
      </fieldset>
      <div className="form-grid">
        <label>
          Visibility
          <select name="status" defaultValue={project?.status || 'draft'}>
            <option value="draft">Draft (only visible to you)</option>
            <option value="published">Published (visible on the portfolio)</option>
          </select>
        </label>
        <label>
          Display order
          <input
            name="sort_order"
            type="number"
            min="0"
            max="9999"
            step="1"
            defaultValue={project?.sort_order ?? 0}
            required
          />
          <span className="form-help">Lower numbers appear first.</span>
        </label>
      </div>
      <label className="checkbox-label">
        <input name="featured" type="checkbox" defaultChecked={project?.featured ?? false} />
        Mark as featured in the dashboard
      </label>
      {state.error && (
        <p role="alert" className="form-error">
          {state.error}
        </p>
      )}
      <div className="form-actions">
        <button className="button button-primary" disabled={pending}>
          {pending ? 'Saving…' : project ? 'Save changes ↗' : 'Create project ↗'}
        </button>
        <Link className="button button-secondary" href="/admin">
          Cancel
        </Link>
      </div>
      <p className="form-help">
        Published changes appear on the portfolio automatically. Drafts stay private.
      </p>
    </form>
  );
}
export function DeleteProject({ project }: { project: Project }) {
  const [confirm, setConfirm] = useState(false);
  const [state, action, pending] = useActionState(deleteProject, {});
  return (
    <div className="delete-project">
      <h2>Delete project</h2>
      <p>This permanently removes “{project.title}” from the dashboard and portfolio.</p>
      {confirm ? (
        <form action={action}>
          <input type="hidden" name="id" value={project.id} />
          <p role="alert">Delete this project permanently?</p>
          <div className="form-actions">
            <button disabled={pending} className="button button-danger">
              {pending ? 'Deleting…' : 'Yes, delete project'}
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setConfirm(false)}
            >
              Keep project
            </button>
          </div>
          {state.error && (
            <p className="form-error" role="alert">
              {state.error}
            </p>
          )}
        </form>
      ) : (
        <button className="button button-danger" onClick={() => setConfirm(true)}>
          Delete project
        </button>
      )}
    </div>
  );
}
