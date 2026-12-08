import rateLimit from "express-rate-limit";
import { AppError } from "../utils/AppError.js";

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(message, 429));
    },
  });

// General API protection
export const apiLimiter = createLimiter(
  15 * 60 * 1000,
  200,
  "Too many requests from this IP. Please try again later."
);

// Strict limit for admin/staff login & password reset
export const authLimiter = createLimiter(
  15 * 60 * 1000,
  10,
  "Too many login attempts. Please wait 15 minutes and try again."
);

// Public form spam protection (appointments, contact, reviews)
export const publicFormLimiter = createLimiter(
  15 * 60 * 1000,
  15,
  "Too many form submissions. Please wait a few minutes before trying again."
);