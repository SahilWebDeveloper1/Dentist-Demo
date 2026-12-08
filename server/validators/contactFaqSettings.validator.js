import { z } from "zod";
import { CONTACT_STATUS } from "../models/ContactMessage.js";
import { FAQ_CATEGORIES } from "../models/FAQ.js";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createContactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  phone: z.string().trim().min(10, "Valid phone number is required").max(10),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Invalid email address")
    .optional()
    .default(""),
  subject: z.string().trim().max(160).optional().default("General Inquiry"),
  message: z.string().trim().min(1, "Message is required").max(2000),
  consentToContact: z.boolean().refine((v) => v === true, "Consent to contact is required"),
});

export const updateContactStatusSchema = z.object({
  status: z.enum(Object.values(CONTACT_STATUS)),
  staffNotes: z.string().trim().max(1000).optional(),
});

export const createFaqSchema = z.object({
  category: z.enum(FAQ_CATEGORIES),
  question: z.string().trim().min(5).max(260),
  answer: z.string().trim().min(5).max(2500),
  isEmergencyCritical: z.boolean().optional().default(false),
  clinicallyReviewedBy: z.string().regex(objectIdRegex).nullable().optional(),
  displayOrder: z.coerce.number().optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const updateFaqSchema = createFaqSchema.partial();

export const updateSettingsSchema = z.object({
  clinicName: z.string().trim().min(2).max(120).optional(),
  address: z.string().trim().min(5).max(300).optional(),
  primaryPhone: z.string().trim().min(7).max(20).optional(),
  secondaryPhone: z.string().trim().max(20).optional(),
  whatsappNumber: z.string().trim().max(20).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  openingHours: z
    .array(
      z.object({
        day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]),
        isOpen: z.boolean(),
        hoursLabel: z.string().trim(),
        breakLabel: z.string().trim(),
        availabilityNote: z.string().trim(),
      })
    )
    .optional(),
  holidayHoursNotice: z.string().trim().max(400).optional(),
  temporaryClosureNotice: z.string().trim().max(400).optional(),
  mapsEmbedUrl: z.string().trim().optional(),
  directionsUrl: z.string().trim().optional(),
  nearbyLandmarks: z.string().trim().max(300).optional(),
  parkingInfo: z.string().trim().max(300).optional(),
  publicTransportInfo: z.string().trim().max(300).optional(),
  socialLinks: z
    .object({
      instagram: z.string().trim().optional(),
      facebook: z.string().trim().optional(),
      youtube: z.string().trim().optional(),
    })
    .optional(),
});