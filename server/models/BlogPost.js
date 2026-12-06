import mongoose from "mongoose";

export const BLOG_CATEGORIES = Object.freeze([
  "Dental Hygiene",
  "Cosmetic Dentistry",
  "Dental Implants",
  "Orthodontics",
  "Children's Dental Health",
  "Gum Health",
  "Preventive Dentistry",
  "Dental Technology",
]);

const articleSectionSchema = new mongoose.Schema(
  {
    anchorId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    heading: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 8000,
    },
  },
  { _id: false }
);

const blogPostSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be URL-safe"],
    },
    title: {
      type: String,
      required: [true, "Article title is required"],
      trim: true,
      maxlength: [180, "Title cannot exceed 180 characters"],
    },
    excerpt: {
      type: String,
      required: [true, "Short description is required"],
      trim: true,
      maxlength: [400, "Excerpt cannot exceed 400 characters"],
    },
    category: {
      type: String,
      enum: {
        values: BLOG_CATEGORIES,
        message: "Invalid blog category: {VALUE}",
      },
      required: [true, "Category is required"],
      index: true,
    },
    coverImage: {
      url: {
        type: String,
        required: [true, "Cover image URL is required"],
        trim: true,
      },
      publicId: { type: String, trim: true, default: "" },
      alt: { type: String, trim: true, maxlength: 200, default: "" },
    },
    inlineImage: {
      url: { type: String, trim: true, default: "" },
      publicId: { type: String, trim: true, default: "" },
      alt: { type: String, trim: true, maxlength: 200, default: "" },
    },
    sections: {
      type: [articleSectionSchema],
      default: [],
    },
    references: {
      type: [String],
      default: [],
    },
    authorName: {
      type: String,
      trim: true,
      default: "Serene Dental Editorial Team",
      maxlength: 120,
    },
    medicalReviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Dentist",
      default: null,
    },
    medicalReviewerLabel: {
      type: String,
      trim: true,
      maxlength: 180,
      default: "",
    },
    relatedTreatments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Treatment",
      },
    ],
    readTimeMinutes: {
      type: Number,
      min: 1,
      max: 60,
      default: 4,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

blogPostSchema.index({ title: "text", excerpt: "text", category: "text" });

// Auto-generate post slug and section anchorIds if omitted
blogPostSchema.pre("validate", function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  if (Array.isArray(this.sections)) {
    this.sections.forEach((sec) => {
      if (!sec.anchorId && sec.heading) {
        sec.anchorId = sec.heading
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-");
      }
    });
  }
});

blogPostSchema.pre("save", function () {
  if (this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
});

const BlogPost = mongoose.model("BlogPost", blogPostSchema);

export default BlogPost;