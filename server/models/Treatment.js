import mongoose from "mongoose";

export const TREATMENT_CATEGORIES = Object.freeze([
  "General Dentistry",
  "Cosmetic Dentistry",
  "Restorative Dentistry",
  "Orthodontics",
  "Endodontics",
  "Surgical Dentistry",
  "Pediatric Dentistry",
  "Gum / Periodontal Treatment",
]);

const stepSchema = new mongoose.Schema(
  {
    step: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    detail: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { _id: false }
);

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },
  },
  { _id: false }
);

const treatmentSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be URL-safe"],
    },
    name: {
      type: String,
      required: [true, "Treatment name is required"],
      trim: true,
      maxlength: [120, "Treatment name cannot exceed 120 characters"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TreatmentCategory",
      required: [true, "Treatment category is required"],
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, "Short description is required"],
      trim: true,
      maxlength: [320, "Short description cannot exceed 320 characters"],
    },
    image: {
      url: {
        type: String,
        required: [true, "Treatment image URL is required"],
        trim: true,
      },
      publicId: {
        type: String,
        trim: true,
        default: "",
      },
    },
    heroSummary: {
      type: String,
      trim: true,
      maxlength: 600,
    },
    whatIsIt: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    whoNeedsIt: {
      type: [String],
      default: [],
    },
    symptoms: {
      type: [String],
      default: [],
    },
    causes: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    howItWorks: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    stepByStep: {
      type: [stepSchema],
      default: [],
    },
    consultationDiagnosis: {
      type: String,
      trim: true,
      maxlength: 1500,
    },
    preparation: {
      type: [String],
      default: [],
    },
    duringTreatment: {
      type: String,
      trim: true,
      maxlength: 1500,
    },
    recoveryAftercare: {
      type: [String],
      default: [],
    },
    risksLimitations: {
      type: [String],
      default: [],
    },
    expectedTimeline: {
      type: String,
      trim: true,
      maxlength: 600,
    },
    costFactors: {
      type: [String],
      default: [],
    },
    faqs: {
      type: [faqSchema],
      default: [],
    },
    responsibleDentist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dentist",
      default: null,
    },
    lastReviewedAt: {
      type: Date,
      default: null,
    },
    relatedTreatments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Treatment",
      },
    ],
    relatedCases: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Gallery",
      },
    ],
    isOffered: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPopular: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Text index for treatment search
treatmentSchema.index({
  name: "text",
  shortDescription: "text"
});

// Auto-generate URL-safe slug from name if omitted
treatmentSchema.pre("validate", function () {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }
});

const Treatment = mongoose.model("Treatment", treatmentSchema);

export default Treatment;