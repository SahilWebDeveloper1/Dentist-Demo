import { z } from "zod";
import { GALLERY_CATEGORIES } from "../models/Gallery.js";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createGallerySchema = z.object({
  caseId: z.string().trim().min(2).max(30).toUpperCase(),
  category: z.enum(GALLERY_CATEGORIES),
  treatmentName: z.string().trim().min(2).max(140),
  treatmentRef: z.string().regex(objectIdRegex).nullable().optional(),
  dentistRef: z.string().regex(objectIdRegex).nullable().optional(),
  duration: z.string().trim().max(80).optional().default(""),
  briefDescription: z.string().trim().min(10).max(360),
  caseDetails: z.object({
    patientConcern: z.string().trim().min(5).max(600),
    initialCondition: z.string().trim().min(5).max(600),
    dentistAssessment: z.string().trim().min(5).max(800),
    treatmentPerformed: z.string().trim().min(5).max(800),
    treatmentStages: z.array(z.string().trim()).optional().default([]),
    finalOutcome: z.string().trim().min(5).max(600),
    aftercare: z.string().trim().max(600).optional().default(""),
    consentDisclaimer: z.string().trim().max(400).optional(),
  }),
  consent: z.object({
    photoPermission: z.boolean(),
    publicDisplayPermission: z.boolean(),
    consentSignedAt: z.coerce.date().nullable().optional(),
  }),
  isPublished: z.boolean().optional().default(false),
  displayOrder: z.coerce.number().optional().default(0),
});

export const updateGallerySchema = createGallerySchema.partial();