import { z } from "zod";
import { REVIEW_SOURCES, REVIEW_STATUS } from "../models/Review.js";

export const createReviewSchema = z.object({
  patientFullName: z.string().trim().min(2, "Name is required").max(100),
  contactInfo: z.string().trim().min(5, "Email or phone is required").max(120),
  appointmentReference: z.string().trim().min(3, "Appointment reference or visit date is required").max(80),
  rating: z.coerce.number().min(1).max(5),
  reviewText: z.string().trim().min(10, "Review must be at least 10 characters").max(1500),
  treatmentCategory: z.string().trim().max(80).optional().default(""),
  treatmentConsented: z.boolean().optional().default(false),
  consentGiven: z.boolean().refine((v) => v === true, "Consent is required to submit feedback"),
});

export const moderateReviewSchema = z.object({
  status: z.enum([REVIEW_STATUS.APPROVED, REVIEW_STATUS.REJECTED]),
  displayName: z.string().trim().max(60).optional(),
  source: z.enum(REVIEW_SOURCES).optional(),
});