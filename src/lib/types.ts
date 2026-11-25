export const categories = ['Web application', 'Community', 'Event website'] as const;
export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  technologies: string[];
  image_url: string | null;
  github_url: string | null;
  live_url: string | null;
  status: 'draft' | 'published';
  featured: boolean;
  sort_order: number;
  created_at?: string;
};
