import mongoose from "mongoose";

export const NOTIFICATION_TYPES = Object.freeze([
  "appointment_request_ack",
  "receptionist_new_request",
  "appointment_confirmed",
  "appointment_rescheduled",
  "appointment_cancelled",
  "appointment_rejected",
  "appointment_reminder",
  "contact_reply",
  "password_reset",
]);

const notificationLogSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      default: null,
      index: true,
    },
    contactMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ContactMessage",
      default: null,
    },
    recipientEmail: {
      type: String,
      required: [true, "Recipient email is required"],
      lowercase: true,
      trim: true,
      index: true,
    },
    recipientName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
    notificationType: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    status: {
      type: String,
      enum: ["sent", "failed"],
      default: "sent",
      index: true,
    },
    errorMessage: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    triggeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

notificationLogSchema.index({ createdAt: -1 });

const NotificationLog = mongoose.model(
  "NotificationLog",
  notificationLogSchema
);

export default NotificationLog;