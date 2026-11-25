'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { authClient, configured, getAdmin } from '@/lib/supabase/server';
import { parseProject, imageExtension } from '@/lib/validation';
export type ActionState = { error?: string };
export async function login(_previous: ActionState, form: FormData): Promise<ActionState> {
  if (!configured())
    return { error: 'Connect Supabase before signing in. See README.md for setup.' };
  const email = String(form.get('email') || '').trim(),
    password = String(form.get('password') || '');
  if (!email || email.length > 254 || !password || password.length > 256)
    return { error: 'Enter your email and password.' };
  const supabase = await authClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: 'Sign-in failed. Check your credentials or try again later.' };
  if (!(await getAdmin())) {
    await supabase.auth.signOut();
    return { error: 'This account does not have portfolio access.' };
  }
  redirect('/admin');
}
export async function logout() {
  if (configured()) await (await authClient()).auth.signOut();
  redirect('/admin/login');
}
export async function saveProject(_previous: ActionState, form: FormData): Promise<ActionState> {
  const admin = await getAdmin();
  if (!admin) return { error: 'Your session has expired. Sign in again.' };
  let input;
  try {
    input = parseProject(form);
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Check the form and try again.' };
  }
  const id = String(form.get('id') || '');
  if (id && !/^[0-9a-f-]{36}$/i.test(id)) return { error: 'Invalid project identifier.' };
  let old: { slug: string; image_url: string | null } | null = null;
  if (id) {
    const { data, error } = await admin.supabase
      .from('projects')
      .select('slug,image_url')
      .eq('id', id)
      .single();
    if (error || !data) return { error: 'This project could not be found.' };
    old = data;
  }
  let uploadPath: string | null = null;
  const file = form.get('thumbnail');
  if (file instanceof File && file.size) {
    if (file.size > 4 * 1024 * 1024) return { error: 'The image must be 4 MB or smaller.' };
    const bytes = new Uint8Array(await file.arrayBuffer());
    let extension;
    try {
      extension = imageExtension(bytes, file.type);
    } catch (error) {
      return { error: (error as Error).message };
    }
    uploadPath = `${admin.user.id}/${crypto.randomUUID()}.${extension}`;
    const { error } = await admin.supabase.storage
      .from('project-images')
      .upload(uploadPath, bytes, {
        contentType: file.type,
        upsert: false,
        cacheControl: '31536000',
      });
    if (error)
      return {
        error: 'Image upload failed. Check the storage bucket configuration and try again.',
      };
    input.image_url = admin.supabase.storage
      .from('project-images')
      .getPublicUrl(uploadPath).data.publicUrl;
  }
  const query = id
    ? admin.supabase.from('projects').update(input).eq('id', id)
    : admin.supabase.from('projects').insert(input);
  const { error } = await query.select('id').single();
  if (error) {
    if (uploadPath) await admin.supabase.storage.from('project-images').remove([uploadPath]);
    return {
      error:
        error.code === '23505'
          ? 'That slug is already in use. Choose a unique project slug.'
          : 'The project could not be saved. Please try again.',
    };
  }
  if (old?.image_url && old.image_url !== input.image_url)
    await removeOwnedImage(old.image_url, admin);
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath(`/projects/${input.slug}`);
  if (old) revalidatePath(`/projects/${old.slug}`);
  revalidatePath('/admin');
  redirect('/admin?saved=1');
}
async function removeOwnedImage(
  url: string,
  admin: NonNullable<Awaited<ReturnType<typeof getAdmin>>>,
) {
  const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/project-images/${admin.user.id}/`;
  if (url.startsWith(prefix)) {
    const filename = url.slice(prefix.length);
    if (/^[0-9a-f-]+\.(png|jpg|webp)$/i.test(filename))
      await admin.supabase.storage.from('project-images').remove([`${admin.user.id}/${filename}`]);
  }
}
export async function deleteProject(_previous: ActionState, form: FormData): Promise<ActionState> {
  const admin = await getAdmin();
  if (!admin) return { error: 'Your session has expired. Sign in again.' };
  const id = String(form.get('id') || '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: 'Invalid project identifier.' };
  const { data, error } = await admin.supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .select('slug,image_url')
    .single();
  if (error) return { error: 'Could not delete the project. Please try again.' };
  if (data.image_url) await removeOwnedImage(data.image_url, admin);
  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath(`/projects/${data.slug}`);
  revalidatePath('/admin');
  redirect('/admin?deleted=1');
}
