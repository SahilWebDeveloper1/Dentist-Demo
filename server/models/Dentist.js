import mongoose from "mongoose";

export const DENTAL_SPECIALIZATIONS = Object.freeze([
  "General Dentist",
  "Orthodontist",
  "Endodontist",
  "Periodontist",
  "Prosthodontist",
  "Oral and Maxillofacial Surgeon",
  "Pediatric Dentist",
  "Implantologist",
]);

export const DAYS_OF_WEEK = Object.freeze([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

const availabilityDaySchema = new mongoose.Schema(
  {
    dayOfWeek: {
      type: String,
      enum: DAYS_OF_WEEK,
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    mode: {
      type: String,
      enum: ["regular", "appointment_only", "emergency_only"],
      default: "regular",
    },
  },
  { _id: false }
);

const dentistSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be URL-safe (e.g. dr-ananya-sharma)",
      ],
    },
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      maxlength: [100, "Full name cannot exceed 100 characters"],
    },
    designation: {
      type: String,
      required: [true, "Designation / professional title is required"],
      trim: true,
      maxlength: [140, "Designation cannot exceed 140 characters"],
    },
    qualifications: {
      type: String,
      required: [true, "Qualifications are required"],
      trim: true,
      maxlength: [220, "Qualifications cannot exceed 220 characters"],
    },
    primarySpecialization: {
      type: String,
      required: [true, "Primary specialization label is required"],
      trim: true,
      maxlength: [140, "Primary specialization cannot exceed 140 characters"],
    },
    specializations: {
      type: [
        {
          type: String,
          enum: DENTAL_SPECIALIZATIONS,
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one specialization is required",
      },
      index: true,
    },
    experienceYears: {
      type: Number,
      required: [true, "Years of experience is required"],
      min: [0, "Experience cannot be negative"],
      max: [70, "Experience seems invalid"],
    },
    photo: {
      url: {
        type: String,
        required: [true, "Profile photo URL is required"],
        trim: true,
      },
      publicId: {
        type: String,
        trim: true,
        default: "",
      },
    },
    shortBio: {
      type: String,
      required: [true, "Short biography is required"],
      trim: true,
      maxlength: [400, "Short biography cannot exceed 400 characters"],
    },
    biography: {
      type: String,
      trim: true,
      maxlength: [2000, "Biography cannot exceed 2000 characters"],
    },
    professionalJourney: {
      type: String,
      trim: true,
      maxlength: [2000, "Professional journey cannot exceed 2000 characters"],
    },
    clinicalInterests: {
      type: [String],
      default: [],
    },
    treatmentsProvided: {
      type: [String],
      default: [],
    },
    languagesSpoken: {
      type: [String],
      default: ["English", "Hindi"],
    },
    credentials: {
      education: {
        type: String,
        trim: true,
        maxlength: 300,
      },
      dentalRegistration: {
        type: String,
        required: [true, "DCI / State Dental Council registration is required"],
        trim: true,
        maxlength: 140,
      },
      specializationCredentials: {
        type: String,
        trim: true,
        maxlength: 300,
      },
      memberships: {
        type: [String],
        default: [],
      },
      verifiedAwards: {
        type: [String],
        default: [],
      },
    },
    weeklyAvailability: {
      type: [availabilityDaySchema],
      default: [],
    },
    isAcceptingAppointments: {
      type: Boolean,
      default: true,
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate URL-safe slug from fullName if omitted
dentistSchema.pre("validate", function () {
  if (!this.slug && this.fullName) {
    this.slug = this.fullName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }
});

// Check if dentist works on a given Date (day-only availability)
dentistSchema.methods.isAvailableOnDate = function (targetDate) {
  if (!this.isActive || !this.isAcceptingAppointments) return false;

  const dateObj = new Date(targetDate);
  if (Number.isNaN(dateObj.getTime())) return false;

  const jsDayToName = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const dayName = jsDayToName[dateObj.getUTCDay()];
  const daySlot = this.weeklyAvailability.find((s) => s.dayOfWeek === dayName);

  return Boolean(daySlot && daySlot.isAvailable);
};

const Dentist = mongoose.model("Dentist", dentistSchema);

export default Dentist;