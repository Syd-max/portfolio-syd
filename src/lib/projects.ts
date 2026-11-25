import 'server-only';
import { configured, publicClient } from './supabase/server';
import { seedProjects } from './seed';
import type { Project } from './types';
import { cache } from 'react';
export const getProjects = cache(async (): Promise<Project[]> => {
  if (!configured()) return seedProjects;
  const { data, error } = await publicClient()
    .from('projects')
    .select('*')
    .eq('status', 'published')
    .order('sort_order')
    .order('created_at', { ascending: false });
  if (error) throw new Error('Projects could not be loaded. Please try again.');
  return data as Project[];
});
export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug);
}
