import { readFileSync } from 'node:fs';
import { getCollection, type CollectionEntry } from 'astro:content';
import { lifeCategories } from '../site';

export interface Post {
  id: string;
  href: string;
  title: string;
  date: Date;
  dateLabel: string;
  updated: Date | undefined;
  updatedLabel: string | undefined;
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
const ARIZONA = 'America/Phoenix';
const dayLabel = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone }).format(date).replace('Sept', 'Sep');
const isoDay = (date: Date, timeZone: string) => new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);

/** A date typed without a time is midnight UTC, which is still the day before in Arizona. Parsing hides the difference, so read the source. */
function zoneOf(entry: CollectionEntry<'posts'>, key: 'date' | 'updated') {
  const source = readFileSync(entry.filePath!, 'utf8');
  return new RegExp(`^${key}\\s*[:=]\\s*["']?\\d{4}-\\d{2}-\\d{2}["']?\\s*$`, 'm').test(source) ? 'UTC' : ARIZONA;
}

function toPost(entry: CollectionEntry<'posts'>): Post {
  const { title, description, categories, tags, draft, updated, date = new Date() } = entry.data;
  const dateZone = zoneOf(entry, 'date');
  const updatedZone = zoneOf(entry, 'updated');
  if (updated && entry.data.date && isoDay(updated, updatedZone) < isoDay(date, dateZone)) {
    throw new Error(`${entry.id}: a post cannot be updated before its date.`);
  }
  return {
    id: entry.id,
    href: `/posts/${entry.id}/`,
    title,
    date,
    dateLabel: entry.data.date ? dayLabel(date, dateZone) : 'no date',
    // An update on the day of the post can carry an earlier time than the post itself.
    updated: updated && new Date(Math.max(updated.getTime(), date.getTime())),
    updatedLabel: updated && dayLabel(updated, updatedZone),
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

/** Posts that share tags or categories, closest first. A rare shared term counts for more than a common one. */
export function relatedPosts(posts: Post[], post: Post, exclude: Post, limit = 4) {
  const uses = new Map<string, number>();
  for (const term of posts.flatMap(termsOf)) uses.set(term, (uses.get(term) ?? 0) + 1);
  const own = new Set(termsOf(post));
  const score = (other: Post) =>
    termsOf(other)
      .filter((term) => own.has(term))
      .reduce((sum, term) => sum + 1 / uses.get(term)!, 0);
  const gap = (other: Post) => Math.abs(other.date.getTime() - post.date.getTime());
  return posts
    .filter((other) => other !== post && other !== exclude && score(other) > 0)
    .sort((a, b) => score(b) - score(a) || gap(a) - gap(b))
    .slice(0, limit);
}

const termsOf = (post: Post) => [...new Set([...post.tags, ...post.categories])];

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
