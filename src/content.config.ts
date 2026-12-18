import { defineCollection } from "astro:content";
import { scenes } from "./data/scenes";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { projectCategoryIds } from "./data/profile";

const projectLink = z.object({
  label: z.string(),
  href: z.string().refine((value) => URL.canParse(value), {
    message: "Expected a valid URL.",
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    summary: z.string(),
    category: z.enum(projectCategoryIds),
    status: z.string(),
    year: z.number(),
    updatedAt: z.coerce.date().optional(),
    role: z.string(),
    anonymous: z.boolean().optional(),
    stack: z.array(z.string()),
    links: z.array(projectLink),
    demoUrl: z.url().optional(),
    coverImage: z.string(),
    logo: z.string().optional(),
    result: z.string().optional(),
    metric: z.string().optional(),
    proof: z.array(z.string()).optional(),
    displayTitle: z.string().trim().min(1).optional(),
    shortDescription: z.string().trim().min(1).optional(),
    scene: z.enum(scenes).optional(),
    featuredOrder: z.number().int().positive().optional(),
    story: z
      .object({
        summary: z.string().min(1),
        question: z.string().min(1),
        highlight: z.string().min(1),
        outcome: z.string().min(1),
        action: z.string().min(1),
        target: z.enum(["chapter-1", "chapter-2"]).default("chapter-2"),
      })
      .optional(),
    priority: z.number(),
  }),
});

export const collections = { projects };
