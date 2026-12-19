import { getCollection, type CollectionEntry } from 'astro:content';

export { categoryLabels, type Category } from './labels';

export type Project = CollectionEntry<'projects'>;
export type Post = CollectionEntry<'writing'>;

export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Published posts, newest first. Drafts show only in `astro dev`. */
export async function getPosts(): Promise<Post[]> {
  const all = await getCollection('writing', (p) => import.meta.env.DEV || !p.data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.data.title.localeCompare(b.data.title));
}

/**
 * 'long': December 10, 2026. 'short': Dec 10, 2026.
 * 'month': December 2026, the site's format for posts (the day adds little to a research note).
 */
export function formatDate(date: Date, style: 'long' | 'short' | 'month' = 'long'): string {
  if (style === 'month') {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', timeZone: 'UTC' });
  }
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** Minutes to read a Markdown body at 230 words a minute, ignoring code and markup. */
export function readingTime(body = ''): number {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^import .*$/gm, ' ')
    .replace(/[#*_>`[\]()-]/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function pad(n: number): string {
  return String(n).padStart(2, '0');
}
