import { z } from "zod";
import { BLOG_CATEGORIES } from "../models/BlogPost.js";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createBlogSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  title: z.string().trim().min(5).max(180),
  excerpt: z.string().trim().min(10).max(400),
  category: z.enum(BLOG_CATEGORIES),
  sections: z
    .array(
      z.object({
        anchorId: z.string().trim().toLowerCase().optional(),
        heading: z.string().trim().min(2).max(180),
        body: z.string().trim().min(10).max(8000),
      })
    )
    .optional()
    .default([]),
  references: z.array(z.string().trim()).optional().default([]),
  authorName: z.string().trim().max(120).optional(),
  medicalReviewer: z.string().regex(objectIdRegex).nullable().optional(),
  medicalReviewerLabel: z.string().trim().max(180).optional().default(""),
  relatedTreatments: z.array(z.string().regex(objectIdRegex)).optional().default([]),
  readTimeMinutes: z.coerce.number().min(1).max(60).optional().default(4),
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(false),
});

export const updateBlogSchema = createBlogSchema.partial();