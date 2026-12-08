import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createCategorySchema = z.object({
  code: z.string().trim().max(10).optional().default(""),
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  description: z.string().trim().max(500).optional().default(""),
  displayOrder: z.coerce.number().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createTreatmentSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  name: z.string().trim().min(2).max(120),
  category: z.string().regex(objectIdRegex, "Valid TreatmentCategory ID is required"),
  shortDescription: z.string().trim().min(10).max(320),
  heroSummary: z.string().trim().max(600).optional().default(""),
  whatIsIt: z.string().trim().max(2000).optional().default(""),
  whoNeedsIt: z.array(z.string().trim()).optional().default([]),
  symptoms: z.array(z.string().trim()).optional().default([]),
  causes: z.array(z.string().trim()).optional().default([]),
  benefits: z.array(z.string().trim()).optional().default([]),
  howItWorks: z.string().trim().max(2000).optional().default(""),
  stepByStep: z
    .array(
      z.object({
        step: z.string().trim().max(10),
        title: z.string().trim().max(120),
        detail: z.string().trim().max(500),
      })
    )
    .optional()
    .default([]),
  consultationDiagnosis: z.string().trim().max(1500).optional().default(""),
  preparation: z.array(z.string().trim()).optional().default([]),
  duringTreatment: z.string().trim().max(1500).optional().default(""),
  recoveryAftercare: z.array(z.string().trim()).optional().default([]),
  risksLimitations: z.array(z.string().trim()).optional().default([]),
  expectedTimeline: z.string().trim().max(600).optional().default(""),
  costFactors: z.array(z.string().trim()).optional().default([]),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().max(250),
        answer: z.string().trim().max(1500),
      })
    )
    .optional()
    .default([]),
  responsibleDentist: z.string().regex(objectIdRegex).nullable().optional(),
  lastReviewedAt: z.coerce.date().nullable().optional(),
  relatedTreatments: z.array(z.string().regex(objectIdRegex)).optional().default([]),
  relatedCases: z.array(z.string().regex(objectIdRegex)).optional().default([]),
  isOffered: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isPopular: z.boolean().optional().default(false),
});

export const updateTreatmentSchema = createTreatmentSchema.partial();