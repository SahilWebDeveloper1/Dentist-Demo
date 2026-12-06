import mongoose from "mongoose";

const openingHourSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      required: true,
    },
    isOpen: { type: Boolean, default: true },
    hoursLabel: { type: String, trim: true, default: "9:30 AM – 7:00 PM" },
    breakLabel: { type: String, trim: true, default: "1:30 PM – 2:00 PM" },
    availabilityNote: {
      type: String,
      trim: true,
      default: "Regular Clinic Hours",
    },
  },
  { _id: false }
);

const clinicSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: "clinic_main",
      unique: true,
      immutable: true,
    },
    clinicName: {
      type: String,
      required: true,
      trim: true,
      default: "Serene Dental Studio",
    },
    address: {
      type: String,
      required: true,
      trim: true,
      default:
        "Ground Floor, M-42, Main Market Road, Greater Kailash Part II, New Delhi – 110048, India",
    },
    primaryPhone: {
      type: String,
      required: true,
      trim: true,
      default: "+91 98100 00000",
    },
    secondaryPhone: {
      type: String,
      trim: true,
      default: "+91 11 4100 0000",
    },
    whatsappNumber: {
      type: String,
      trim: true,
      default: "+91 98100 00000",
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      default: "care@serenedental.in",
    },
    openingHours: {
      type: [openingHourSchema],
      default: [],
    },
    holidayHoursNotice: {
      type: String,
      trim: true,
      default:
        "National & Festival Holidays: Open for pre-scheduled urgent care only.",
    },
    temporaryClosureNotice: {
      type: String,
      trim: true,
      default: "",
    },
    mapsEmbedUrl: { type: String, trim: true, default: "" },
    directionsUrl: { type: String, trim: true, default: "" },
    nearbyLandmarks: { type: String, trim: true, default: "" },
    parkingInfo: { type: String, trim: true, default: "" },
    publicTransportInfo: { type: String, trim: true, default: "" },
    socialLinks: {
      instagram: { type: String, trim: true, default: "" },
      facebook: { type: String, trim: true, default: "" },
      youtube: { type: String, trim: true, default: "" },
    },
  },
  { timestamps: true }
);

// Always returns (or initializes) the single clinic settings document
clinicSettingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne({ singletonKey: "clinic_main" });
  if (!settings) {
    settings = await this.create({ singletonKey: "clinic_main" });
  }
  return settings;
};

const ClinicSettings = mongoose.model("ClinicSettings", clinicSettingsSchema);

export default ClinicSettings;