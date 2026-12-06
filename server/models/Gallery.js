import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

export const GALLERY_CATEGORIES = Object.freeze([
  "Teeth Whitening",
  "Dental Implants",
  "Veneers",
  "Orthodontics",
  "Smile Makeover",
  "Restorative Dentistry",
]);

const imageAssetSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    publicId: {
      type: String,
      trim: true,
      default: "",
    },
    alt: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
  },
  { _id: false }
);

const gallerySchema = new mongoose.Schema(
  {
    caseId: {
      type: String,
      required: [true, "Anonymized Case ID is required (e.g. SG-01)"],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 30,
    },
    category: {
      type: String,
      enum: {
        values: GALLERY_CATEGORIES,
        message: "Invalid gallery category: {VALUE}",
      },
      required: [true, "Category is required"],
      index: true,
    },
    treatmentName: {
      type: String,
      required: [true, "Treatment name is required"],
      trim: true,
      maxlength: [140, "Treatment name cannot exceed 140 characters"],
    },
    treatmentRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Treatment",
      default: null,
    },
    dentistRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dentist",
      default: null,
    },
    duration: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    briefDescription: {
      type: String,
      required: [true, "Brief case description is required"],
      trim: true,
      maxlength: [360, "Brief description cannot exceed 360 characters"],
    },
    beforeImage: {
      type: imageAssetSchema,
      required: [true, "Before photograph is required"],
    },
    afterImage: {
      type: imageAssetSchema,
      required: [true, "After photograph is required"],
    },
    caseDetails: {
      patientConcern: {
        type: String,
        required: [true, "Patient concern is required"],
        trim: true,
        maxlength: 600,
      },
      initialCondition: {
        type: String,
        required: [true, "Initial condition is required"],
        trim: true,
        maxlength: 600,
      },
      dentistAssessment: {
        type: String,
        required: [true, "Dentist assessment is required"],
        trim: true,
        maxlength: 800,
      },
      treatmentPerformed: {
        type: String,
        required: [true, "Treatment performed is required"],
        trim: true,
        maxlength: 800,
      },
      treatmentStages: {
        type: [String],
        default: [],
      },
      finalOutcome: {
        type: String,
        required: [true, "Final outcome is required"],
        trim: true,
        maxlength: 600,
      },
      aftercare: {
        type: String,
        trim: true,
        maxlength: 600,
        default: "",
      },
      consentDisclaimer: {
        type: String,
        trim: true,
        maxlength: 400,
        default:
          "Displayed with written patient consent. Individual clinical outcomes and timelines vary.",
      },
    },
    consent: {
      photoPermission: {
        type: Boolean,
        required: [true, "Explicit photo permission is required"],
        default: false,
      },
      publicDisplayPermission: {
        type: Boolean,
        required: [true, "Explicit public display permission is required"],
        default: false,
      },
      consentSignedAt: {
        type: Date,
        default: null,
      },
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
  },
  { timestamps: true }
);

// Enforce patient consent before allowing public display
gallerySchema.pre("save", function () {
  const hasValidConsent =
    this.consent?.photoPermission === true &&
    this.consent?.publicDisplayPermission === true;

  if (this.isPublished && !hasValidConsent) {
    throw new AppError(
      "Cannot publish Smile Gallery case without photo and public display consent.",
      400
    );
  }
});

const Gallery = mongoose.model("Gallery", gallerySchema);

export default Gallery;