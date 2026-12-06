import mongoose from "mongoose";

export const FAQ_CATEGORIES = Object.freeze([
  "General Questions",
  "Appointments",
  "Treatments",
  "Payments",
  "First-Time Patients",
  "Emergency Dentistry",
]);

const faqSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: {
        values: FAQ_CATEGORIES,
        message: "Invalid FAQ category: {VALUE}",
      },
      required: [true, "FAQ category is required"],
      index: true,
    },
    question: {
      type: String,
      required: [true, "Question is required"],
      trim: true,
      maxlength: [260, "Question cannot exceed 260 characters"],
    },
    answer: {
      type: String,
      required: [true, "Answer is required"],
      trim: true,
      maxlength: [2500, "Answer cannot exceed 2500 characters"],
    },
    isEmergencyCritical: {
      type: Boolean,
      default: false,
    },
    clinicallyReviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dentist",
      default: null,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

faqSchema.index({ question: "text", answer: "text", category: "text" });

const FAQ = mongoose.model("FAQ", faqSchema);

export default FAQ;