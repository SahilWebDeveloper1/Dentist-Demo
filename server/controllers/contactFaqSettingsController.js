import ContactMessage, { CONTACT_STATUS } from "../models/ContactMessage.js";
import FAQ from "../models/FAQ.js";
import ClinicSettings from "../models/ClinicSettings.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendEmail } from "../utils/sendEmail.js";

// ===== Contact Messages =====
export const submitContactMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.create(req.body);

  if (process.env.RECEPTION_EMAIL) {
    await sendEmail({
      to: process.env.RECEPTION_EMAIL,
      recipientName: "Clinic Reception",
      subject: `Contact Inquiry: ${msg.subject}`,
      notificationType: "contact_reply",
      contactMessageId: msg._id,
      html: `<p><strong>From:</strong> ${msg.name} (${msg.phone}${msg.email ? ` / ${msg.email}` : ""})</p><p><strong>Subject:</strong> ${msg.subject}</p><p>${msg.message}</p>`,
      text: `From: ${msg.name} (${msg.phone}). Subject: ${msg.subject}. Message: ${msg.message}`,
    });
  }

  res.status(201).send({
    success: true,
    message: "Your message has been received. Our team will contact you shortly.",
  });
});

export const getAllContactMessages = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const messages = await ContactMessage.find(filter)
    .select("+staffNotes +handledBy")
    .sort({ createdAt: -1 });
  res.status(200).send({ success: true, messages });
});

export const updateContactStatus = asyncHandler(async (req, res, next) => {
  const msg = await ContactMessage.findById(req.params.id).select(
    "+staffNotes +handledBy"
  );
  if (!msg) return next(new AppError("Contact message not found", 404));

  msg.status = req.body.status;
  msg.handledBy = req.user._id;
  if (req.body.staffNotes !== undefined) msg.staffNotes = req.body.staffNotes;
  if (req.body.status === CONTACT_STATUS.RESOLVED) msg.resolvedAt = new Date();

  await msg.save();
  res.status(200).send({ success: true, message: msg });
});

// ===== FAQs =====
export const getPublishedFaqs = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = { isPublished: true };
  if (category && category !== "all") filter.category = category;
  if (search) filter.$text = { $search: search };

  const faqs = await FAQ.find(filter).sort({ displayOrder: 1, createdAt: 1 });
  res.status(200).send({ success: true, faqs });
});

export const createFaq = asyncHandler(async (req, res) => {
  const faq = await FAQ.create(req.body);
  res.status(201).send({ success: true, faq });
});

export const updateFaq = asyncHandler(async (req, res, next) => {
  const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!faq) return next(new AppError("FAQ not found", 404));
  res.status(200).send({ success: true, faq });
});

export const deleteFaq = asyncHandler(async (req, res, next) => {
  const faq = await FAQ.findByIdAndDelete(req.params.id);
  if (!faq) return next(new AppError("FAQ not found", 404));
  res.status(200).send({ success: true, message: "FAQ deleted" });
});

// ===== Clinic Settings =====
export const getClinicSettings = asyncHandler(async (_req, res) => {
  const settings = await ClinicSettings.getSettings();
  res.status(200).send({ success: true, settings });
});

export const updateClinicSettings = asyncHandler(async (req, res) => {
  const settings = await ClinicSettings.getSettings();
  Object.assign(settings, req.body);
  await settings.save();
  res.status(200).send({ success: true, settings });
});
