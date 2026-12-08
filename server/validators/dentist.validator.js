import { z } from "zod";
import { DAYS_OF_WEEK, DENTAL_SPECIALIZATIONS } from "../models/Dentist.js";

const availabilityDaySchema = z.object({
  dayOfWeek: z.enum(DAYS_OF_WEEK),
  isAvailable: z.boolean().default(true),
  mode: z.enum(["regular", "appointment_only", "emergency_only"]).default("regular"),
});

export const createDentistSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  fullName: z.string().trim().min(2).max(100),
  designation: z.string().trim().min(2).max(140),
  qualifications: z.string().trim().min(2).max(220),
  primarySpecialization: z.string().trim().min(2).max(140),
  specializations: z.array(z.enum(DENTAL_SPECIALIZATIONS)).min(1, "Select at least one specialization"),
  experienceYears: z.coerce.number().min(0).max(70),
  shortBio: z.string().trim().min(10).max(400),
  biography: z.string().trim().max(2000).optional().default(""),
  professionalJourney: z.string().trim().max(2000).optional().default(""),
  clinicalInterests: z.array(z.string().trim()).optional().default([]),
  treatmentsProvided: z.array(z.string().trim()).optional().default([]),
  languagesSpoken: z.array(z.string().trim()).optional().default(["English", "Hindi"]),
  credentials: z.object({
    education: z.string().trim().max(300).optional().default(""),
    dentalRegistration: z.string().trim().min(2, "Dental registration is required").max(140),
    specializationCredentials: z.string().trim().max(300).optional().default(""),
    memberships: z.array(z.string().trim()).optional().default([]),
    verifiedAwards: z.array(z.string().trim()).optional().default([]),
  }),
  weeklyAvailability: z.array(availabilityDaySchema).optional().default([]),
  isAcceptingAppointments: z.boolean().optional().default(true),
  displayOrder: z.coerce.number().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const updateDentistSchema = createDentistSchema.partial();