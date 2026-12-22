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
      description: z.string().optional(),
      categories: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      draft: flag.default(false),
    })
    .refine((post) => post.draft || post.date, { message: 'A published post needs a date.', path: ['date'] }),
});

const about = defineCollection({
  loader: glob({ pattern: '_index.md', base: './content/about' }),
  schema: z.object({ title: z.string(), date: z.coerce.date() }),
});

export const collections = { posts, about };
