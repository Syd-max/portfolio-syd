import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/projects';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return [
    '',
    '/about',
    '/projects',
    '/contact',
    ...(await getProjects()).map((p) => `/projects/${p.slug}`),
  ].map((path) => ({ url: base + path }));
}
