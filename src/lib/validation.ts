export type ProjectInput = {
  title: string;
  slug: string;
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
};
export function safeUrl(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  const url = new URL(text);
  if (url.protocol !== 'https:' || url.username || url.password || text.length > 2048)
    throw new Error('Links must use HTTPS and contain no credentials.');
  return url.href;
}
export function parseProject(form: FormData): ProjectInput {
  const read = (key: string, max: number, min = 0) => {
    const raw = form.get(key);
    if (typeof raw !== 'string') throw new Error(`Please provide ${key.replaceAll('_', ' ')}.`);
    const value = raw.trim();
    if (value.length < min || value.length > max)
      throw new Error(`${key.replaceAll('_', ' ')} must be ${min}–${max} characters.`);
    return value;
  };
  const title = read('title', 100, 2),
    slug = read('slug', 100, 2);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
    throw new Error('Use lowercase letters, numbers, and single hyphens in the slug.');
  const status = read('status', 20);
  if (status !== 'draft' && status !== 'published') throw new Error('Choose draft or published.');
  const order = read('sort_order', 4, 1);
  if (!/^\d+$/.test(order))
    throw new Error('Display order must be a whole number between 0 and 9999.');
  const technologies = [
    ...new Set(
      read('technologies', 600)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ];
  if (technologies.length > 20 || technologies.some((t) => t.length > 40))
    throw new Error('Use up to 20 technologies, each under 41 characters.');
  return {
    title,
    slug,
    status,
    category: read('category', 60, 2),
    summary: read('summary', 240, 5),
    description: read('description', 10000, 10),
    technologies,
    image_url: safeUrl(read('image_url', 2048)),
    github_url: safeUrl(read('github_url', 2048)),
    live_url: safeUrl(read('live_url', 2048)),
    featured: form.get('featured') === 'on',
    sort_order: Number(order),
  };
}
export function imageExtension(bytes: Uint8Array, type: string): string {
  if (
    type === 'image/png' &&
    bytes[0] === 137 &&
    bytes[1] === 80 &&
    bytes[2] === 78 &&
    bytes[3] === 71 &&
    bytes[4] === 13 &&
    bytes[5] === 10 &&
    bytes[6] === 26 &&
    bytes[7] === 10
  )
    return 'png';
  if (type === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return 'jpg';
  if (
    type === 'image/webp' &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  )
    return 'webp';
  throw new Error('Upload a valid PNG, JPEG, or WebP image.');
}
