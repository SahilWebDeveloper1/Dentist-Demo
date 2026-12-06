import mongoose from "mongoose";

export const REVIEW_STATUS = Object.freeze({
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
});

export const REVIEW_SOURCES = Object.freeze([
  "clinic_form",
  "google",
  "practo",
  "justdial",
]);

const reviewSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      trim: true,
      maxlength: [60, "Display name cannot exceed 60 characters"],
      default: "",
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
      index: true,
    },
    reviewText: {
      type: String,
      required: [true, "Written review is required"],
      trim: true,
      minlength: [10, "Review must be at least 10 characters"],
      maxlength: [1500, "Review cannot exceed 1500 characters"],
    },
    treatmentCategory: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    treatmentConsented: {
      type: Boolean,
      default: false,
    },
    source: {
      type: String,
      enum: REVIEW_SOURCES,
      default: "clinic_form",
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: Object.values(REVIEW_STATUS),
      default: REVIEW_STATUS.PENDING, // Never auto-published
      index: true,
    },

    // Private verification fields (never exposed publicly)
    patientFullName: {
      type: String,
      required: [true, "Patient name is required"],
      trim: true,
      maxlength: 100,
      select: false,
    },
    contactInfo: {
      type: String,
      required: [true, "Email or phone is required for verification"],
      trim: true,
      maxlength: 120,
      select: false,
    },
    appointmentReference: {
      type: String,
      required: [true, "Appointment reference or visit date is required"],
      trim: true,
      maxlength: 80,
      select: false,
    },
    consentGiven: {
      type: Boolean,
      required: [true, "Moderation and display consent is required"],
      validate: {
        validator: (v) => v === true,
        message: "Consent is required to submit feedback",
      },
    },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      select: false,
    },
    moderatedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate privacy-safe display name (e.g. "Aarav Kapoor" -> "Aarav K.")
reviewSchema.pre("validate", function () {
  if (!this.displayName && this.patientFullName) {
    const parts = this.patientFullName.trim().split(/\s+/);
    if (parts.length === 1) {
      this.displayName = parts[0];
    } else {
      const first = parts[0];
      const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
      this.displayName = `${first} ${lastInitial}.`;
    }
  }
});

// Aggregate average rating & total approved review count
reviewSchema.statics.getSummaryStats = async function () {
  const [stats] = await this.aggregate([
    { $match: { status: REVIEW_STATUS.APPROVED } },
    {
      $group: {
        _id: null,
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  return {
    averageRating: stats ? Number(stats.averageRating.toFixed(1)) : 0,
    totalReviews: stats ? stats.totalReviews : 0,
  };
};

const Review = mongoose.model("Review", reviewSchema);

export default Review;