import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({
  label: z.string(),
  href: z.url(),
  /** code: a repository. doc: a paper, PDF or write-up. profile: a GitHub profile, until the repo link is known. */
  kind: z.enum(['code', 'doc', 'profile']).default('code'),
});

// One file per project in src/content/projects. The file name is the URL: /work/<file-name>.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    category: z.enum(['eval', 'infra', 'sciml']),
    status: z.string(),
    role: z.string().optional(),
    period: z.string().optional(),
    summary: z.string(),
    /** One line, ideally with a number: shown on the home page and in the project list. */
    result: z.string().optional(),
    stack: z.array(z.string()),
    links: z.array(link).default([]),
    /** Shown in "Selected work" on the home page. */
    featured: z.boolean().default(false),
    /** A full case study (problem, approach, results, next) rather than a short project note. */
    caseStudy: z.boolean().default(false),
    order: z.number(),
  }),
});

// One file per post in src/content/writing. The file name is the URL: /writing/<file-name>.
const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    /** Projects this post relates to, by file name. */
    related: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, writing };
