import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { BLOG_CATEGORIES } from './lib/categories';

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			category: z.enum(BLOG_CATEGORIES),
			tags: z.array(z.string()).default([]),
			featured: z.boolean().default(false),
			// LLM-SEO / GEO surface. All optional, no backfill required.
			aiSummary: z.string().max(240).optional(),
			faqs: z
				.array(
					z.object({
						question: z.string(),
						answer: z.string(),
					}),
				)
				.optional(),
			notForYou: z.array(z.string()).optional(),
		}),
});

export const collections = { blog };
