import { Router } from "express";
import {
    submitContactMessage,
    getAllContactMessages,
    updateContactStatus,
    getPublishedFaqs,
    createFaq,
    updateFaq,
    deleteFaq,
    getClinicSettings,
    updateClinicSettings,
} from "../controllers/contactFaqSettingsController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { publicFormLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import { createContactSchema, updateContactStatusSchema, createFaqSchema, updateFaqSchema, updateSettingsSchema } from "../validators/contactFaqSettings.validator.js";
import { USER_ROLES } from "../models/User.js";

const router = Router();

// Contact Us
router.post("/contact", publicFormLimiter, validate(createContactSchema), submitContactMessage);
router.get("/contact", protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.RECEPTIONIST), getAllContactMessages);
router.patch("/contact/:id", protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.RECEPTIONIST),
    validate(updateContactStatusSchema), updateContactStatus);

// FAQs
router.get("/faqs", getPublishedFaqs);
router.post("/faqs", protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.EDITOR), validate(createFaqSchema), createFaq);
router.patch("/faqs/:id", protect, restrictTo(USER_ROLES.ADMIN), validate(updateFaqSchema), updateFaq);
router.delete("/faqs/:id", protect, restrictTo(USER_ROLES.ADMIN), deleteFaq);

// Clinic Settings
router.get("/settings", getClinicSettings);
router.patch("/settings", protect, restrictTo(USER_ROLES.ADMIN), validate(updateSettingsSchema), updateClinicSettings);

export default router;
