import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({
  label: z.string(),
  href: z.url(),
  /**
   * code: the project's public repository. demo: a live app. doc: a paper, proposal or write-up of the project.
   * other: supporting material (a résumé, say); it is listed but is not counted as proof of the project.
   * profile: deprecated and never rendered; link the repository instead, or leave links out while the code is private.
   */
  kind: z.enum(['code', 'demo', 'doc', 'other', 'profile']).default('code'),
});

/** Where a project stands. Keep it to one word; versions, counts and roles go in `highlight`, `result` or `role`. */
const projectStatuses = ['Active', 'Shipped', 'Study', 'Completed'] as const;

// One file per project in src/content/projects. The file name is the URL: /work/<file-name>.
// Optional fields render nothing when absent, so they can be filled in later without leaving blanks.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    category: z.enum(['eval', 'infra', 'sciml']),
    status: z.enum(projectStatuses),
    /** A short fact shown under the status, e.g. a version. */
    highlight: z.string().optional(),
    role: z.string().optional(),
    period: z.string().optional(),
    summary: z.string(),
    /** One line on the outcome, ideally with a number: shown on the home page and as the Result callout. */
    result: z.string().optional(),
    /** Languages and tools only; methods belong in the text. */
    stack: z.array(z.string()).default([]),
    links: z.array(link).default([]),
    /** Shown in "Selected work" on the home page. */
    featured: z.boolean().default(false),
    /** A full case study (problem, approach, result, where it leads) rather than a short project note. */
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
