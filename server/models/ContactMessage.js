import mongoose from "mongoose";

export const CONTACT_STATUS = Object.freeze({
  NEW: "new",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
});

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      minlength: [10, "Phone number cannot less than 10 characters"],
      maxlength: [10, "Phone number cannot exceed 10 characters"],
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
      validate: {
        validator: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: "Please provide a valid email address",
      },
    },
    subject: {
      type: String,
      trim: true,
      default: "General Inquiry",
      maxlength: [160, "Subject cannot exceed 160 characters"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
    },
    consentToContact: {
      type: Boolean,
      required: [true, "Consent to contact is required"],
      validate: {
        validator: (v) => v === true,
        message: "Consent to contact is required",
      },
    },
    status: {
      type: String,
      enum: Object.values(CONTACT_STATUS),
      default: CONTACT_STATUS.NEW,
      index: true,
    },
    staffNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
      select: false,
    },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      select: false,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);

export default ContactMessage;