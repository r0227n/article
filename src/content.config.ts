import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1, 'タイトルは必須です'),
      date: z.coerce.date(),
      summary: z.string().min(1, '概要（OGP description）は必須です'),
      thumbnail: image(),
      tags: z.array(z.string().min(1)).min(1, 'タグを1つ以上指定してください'),
      featured: z.boolean().optional().default(false),
      draft: z.boolean().optional().default(false),
      slug: z.string().optional(),
    }),
});

export const collections = { posts };
