import crypto from "crypto";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getCookieOptions,
} from "../utils/jwt.js";
import { sendEmail } from "../utils/sendEmail.js";

const sendAuthTokens = (user, statusCode, res) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  res.cookie("accessToken", accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie(
    "refreshToken",
    refreshToken,
    getCookieOptions(7 * 24 * 60 * 60 * 1000)
  );

  res.status(statusCode).send({
    success: true,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
};

// POST /api/v1/auth/login
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select(
    "+password +failedLoginAttempts +lockUntil"
  );

  if (!user) {
    return next(new AppError("Invalid email or password", 401));
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await user.incrementLoginAttempts();
    return next(new AppError("Invalid email or password", 401));
  }

  sendAuthTokens(user, 200, res);
});

// POST /api/v1/auth/refresh
export const refreshToken = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    return next(new AppError("Refresh token missing", 401));
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    return next(new AppError("Invalid or expired refresh token", 401));
  }

  const user = await User.findById(decoded.id)
  if (!user) {
    return next(new AppError("Session is no longer valid", 401));
  }

  const newAccessToken = signAccessToken(user);
  res.cookie("accessToken", newAccessToken, getCookieOptions(15 * 60 * 1000));

  res.status(200).send({ success: true, message: "Session refreshed" });
});

// POST /api/v1/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");

  res.status(200).send({ success: true, message: "Logged out successfully" });
});

// GET /api/v1/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).send({
    success: true,
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
    },
  });
});

// POST /api/v1/auth/users (Admin only)
export const createStaffUser = asyncHandler(async (req, res, next) => {
  const existing = await User.findOne({ email: req.body.email });
  if (existing) {
    return next(new AppError("An account with this email already exists", 409));
  }

  const user = await User.create({
    ...req.body,
    createdBy: req.user._id,
  });

  res.status(201).send({
    success: true,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  });
});

// PATCH /api/v1/auth/change-password
export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select(
    "+password"
  );
  if (!user || !(await user.comparePassword(currentPassword))) {
    return next(new AppError("Current password is incorrect", 401));
  }

  user.password = newPassword;
  await user.save();

  sendAuthTokens(user, 200, res);
});

// POST /api/v1/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const rawToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/admin/reset-password/${rawToken}`;
    await sendEmail({
      to: user.email,
      recipientName: user.fullName,
      subject: "Password Reset Request — Demo Dental Studio",
      notificationType: "password_reset",
      html: `<p>Hello ${user.fullName},</p><p>Use the link below within 15 minutes to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      text: `Reset your password within 15 minutes: ${resetUrl}`,
    });
  }

  // Always return generic message to prevent email enumeration
  res.status(200).send({
    success: true,
    message: "If an active account exists, a password reset link has been sent.",
  });
});

// POST /api/v1/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res, next) => {
  const tokenHash = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+password");

  if (!user) {
    return next(new AppError("Reset token is invalid or has expired", 400));
  }

  user.password = req.body.password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  sendAuthTokens(user, 200, res);
});
