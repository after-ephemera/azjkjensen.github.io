import { getCollection, type CollectionEntry } from 'astro:content';
import { lifeCategories } from '../site';

export interface Post {
  id: string;
  href: string;
  title: string;
  date: Date;
  dateLabel: string;
  minutes: number;
  side: 'work' | 'life';
  /** Only ever true in dev. */
  draft: boolean;
  description: string | undefined;
  categories: string[];
  tags: string[];
  entry: CollectionEntry<'posts'>;
}

// Post dates carry Arizona or Central offsets. Arizona gives the day each one was written.
const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Phoenix',
});

function toPost(entry: CollectionEntry<'posts'>): Post {
  const { title, description, categories, tags, draft, date = new Date() } = entry.data;
  return {
    id: entry.id,
    href: `/posts/${entry.id}/`,
    title,
    date,
    dateLabel: entry.data.date ? dayFormat.format(date).replace('Sept', 'Sep') : 'no date',
    draft,
    minutes: Math.max(1, Math.round((entry.body ?? '').split(/\s+/).length / 230)),
    side: categories.some((c) => lifeCategories.includes(c)) ? 'life' : 'work',
    description,
    categories,
    tags,
    entry,
  };
}

/** Newest first. Drafts appear in `npm run dev` only. */
export async function getPosts() {
  const entries = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return entries
    .map(toPost)
    .sort((a, b) => b.date.getTime() - a.date.getTime() || b.id.localeCompare(a.id));
}

/** The next part of a series, or else the next older post. */
export function nextPost(posts: Post[], post: Post): Post {
  const part = /-pt-(\d+)$/.exec(post.id);
  const sequel = part && posts.find((p) => p.id.endsWith(post.id.slice(11).replace(/\d+$/, String(Number(part[1]) + 1))));
  return sequel || posts[(posts.indexOf(post) + 1) % posts.length]!;
}

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x26': '&', '#x3C': '<' };

/** The post's own description, or else its opening words. */
export function summary(post: Post, words = 32) {
  if (post.description) return post.description;
  const paragraphs = (post.entry.rendered?.html ?? '').match(/<p>[\s\S]*?<\/p>/g) ?? [];
  const text = paragraphs
    .filter((p) => !p.startsWith('<p><em>'))
    .join(' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#?\w+);/g, (all, name) => entities[name] ?? all)
    .split(/\s+/)
    .filter(Boolean);
  return text.slice(0, words).join(' ') + (text.length > words ? '…' : '');
}

export const taxonomies = ['tags', 'categories'] as const;
export type Taxonomy = (typeof taxonomies)[number];

export function terms(posts: Post[], taxonomy: Taxonomy) {
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    for (const term of post[taxonomy]) groups.set(term, [...(groups.get(term) ?? []), post]);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}
