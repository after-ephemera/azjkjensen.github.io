import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const flag = z.union([z.boolean(), z.enum(['true', 'false']).transform((v) => v === 'true')]);

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/posts' }),
  schema: z
    .object({
      title: z.string(),
      date: z.coerce.date().optional(),
      /** Set by hand when a post changes in a way readers should know about. */
      updated: z.coerce.date().optional(),
      description: z.string().optional(),
      categories: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      draft: flag.default(false),
    })
    .refine((post) => post.draft || post.date, { message: 'A published post needs a date.', path: ['date'] })
    .refine((post) => !post.updated || !post.date || post.updated >= post.date, { message: 'A post cannot be updated before its date.', path: ['updated'] }),
});

const about = defineCollection({
  loader: glob({ pattern: '_index.md', base: './content/about' }),
  schema: z.object({ title: z.string(), date: z.coerce.date() }),
});

export const collections = { posts, about };
