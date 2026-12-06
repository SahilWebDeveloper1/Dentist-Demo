import mongoose from "mongoose";
import crypto from "crypto";

export const APPOINTMENT_STATUS = Object.freeze({
  PENDING: "pending",
  CONFIRMED: "confirmed",
  RESCHEDULED: "rescheduled",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
  REJECTED: "rejected",
});

const appointmentSchema = new mongoose.Schema({
  referenceNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  fullName: {
    type: String,
    required: [true, "Full name is required"],
    trim: true,
    minlength: [2, "Full name must be at least 2 characters"],
    maxlength: [100, "Full name cannot exceed 100 characters"],
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    trim: true,
    maxlength: [20, "Phone number cannot exceed 20 characters"],
    index: true,
  },
  email: {
    type: String,
    required: [true, "Email address is required"],
    lowercase: true,
    trim: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      "Please provide a valid email address",
    ],
    index: true,
  },
  patientType: {
    type: String,
    enum: ["New Patient", "Existing Patient"],
    default: "New Patient",
  },
  preferredDentist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Dentist",
    default: null,
  },
  preferredDentistLabel: {
    type: String,
    trim: true,
    default: "Any Available Dentist",
    maxlength: 140,
  },
  treatment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Treatment",
    default: null,
  },
  treatmentLabel: {
    type: String,
    trim: true,
    default: "General Dental Consultation",
    maxlength: 160,
  },
  preferredDate: {
    type: Date,
    required: [true, "Preferred date is required"],
    index: true,
  },
  preferredTime: {
    type: String,
    required: [true, "Preferred time slot is required"],
    trim: true,
    maxlength: 30,
  },
  alternativeTime: {
    type: String,
    trim: true,
    default: "Flexible / Any Available",
    maxlength: 60,
  },
  assistanceNote: {
    type: String,
    trim: true,
    maxlength: [300, "Assistance note cannot exceed 300 characters"],
    default: "",
  },
  message: {
    type: String,
    trim: true,
    maxlength: [600, "Message cannot exceed 600 characters"],
    default: "",
  },
  status: {
    type: String,
    enum: Object.values(APPOINTMENT_STATUS),
    default: APPOINTMENT_STATUS.PENDING,
    index: true,
  },
  confirmedDentist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Dentist",
    default: null,
  },
  confirmedDate: {
    type: Date,
    default: null,
  },
  confirmedTime: {
    type: String,
    trim: true,
    maxlength: 30,
    default: null,
  },
  cancellationReason: {
    type: String,
    trim: true,
    maxlength: 300,
    default: "",
  },
  cancelledAt: {
    type: Date,
    default: null,
  },
  privacyAccepted: {
    type: Boolean,
    required: [true, "Privacy policy acknowledgement is required"],
    validate: {
      validator: (v) => v === true,
      message: "You must acknowledge the Privacy Policy",
    },
  },
  handledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    select: false,
  },
},
  {
    timestamps: true,
  }
);

// Compound index for fast slot/schedule lookups
appointmentSchema.index({ preferredDentist: 1, preferredDate: 1, status: 1 });

// Auto-generate unique booking reference number (e.g. REQ-2026-7F3A)
appointmentSchema.pre("validate", function () {
  if (!this.referenceNumber) {
    const year = new Date().getFullYear();
    const randomCode = crypto.randomBytes(2).toString("hex").toUpperCase();
    this.referenceNumber = `REQ-${year}-${randomCode}`;
  }
});

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;