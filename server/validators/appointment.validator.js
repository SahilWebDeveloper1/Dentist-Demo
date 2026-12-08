import { z } from "zod";
import { APPOINTMENT_STATUS } from "../models/Appointment.js";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createAppointmentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  patientType: z.enum(["New Patient", "Existing Patient"]).default("New Patient"),
  preferredDentist: z.string().regex(objectIdRegex).nullable().optional(),
  preferredDentistLabel: z.string().trim().max(140).optional().default("Any Available Dentist"),
  treatment: z.string().regex(objectIdRegex).nullable().optional(),
  treatmentLabel: z.string().trim().max(160).optional().default("General Dental Consultation"),
  preferredDate: z.coerce.date({ message: "Valid preferred date is required" }),
  preferredTime: z.string().trim().min(2, "Preferred time slot is required").max(30),
  alternativeTime: z.string().trim().max(60).optional().default("Flexible / Any Available"),
  assistanceNote: z.string().trim().max(300).optional().default(""),
  message: z.string().trim().max(600).optional().default(""),
  privacyAccepted: z.boolean().refine((v) => v === true, "Privacy Policy acknowledgement is required"),
});

export const cancelAppointmentSchema = z.object({
  referenceNumber: z.string().trim().min(4, "Booking reference number is required").toUpperCase(),
  phoneOrEmail: z.string().trim().min(3, "Phone or email is required to verify cancellation"),
  cancellationReason: z.string().trim().max(300).optional().default(""),
});

export const updateAppointmentStatusSchema = z.object({
  status: z.enum(Object.values(APPOINTMENT_STATUS)),
  confirmedDentist: z.string().regex(objectIdRegex).nullable().optional(),
  confirmedDate: z.coerce.date().nullable().optional(),
  confirmedTime: z.string().trim().max(30).nullable().optional(),
});