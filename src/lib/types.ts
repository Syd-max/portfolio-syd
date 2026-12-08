export const categories = ['Web application', 'Community', 'Event website'] as const;
export type ProjectMetric = {
  label: string;
  value: string;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  technologies: string[];
  metrics?: ProjectMetric[];
  image_url: string | null;
  github_url: string | null;
  live_url: string | null;
  secondary_url?: { label: string; url: string };
  status: 'draft' | 'published';
  featured: boolean;
  sort_order: number;
  created_at?: string;
};
