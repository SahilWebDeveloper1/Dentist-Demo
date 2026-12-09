import Review, { REVIEW_STATUS } from "../models/Review.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// GET /api/v1/reviews (Public - approved only + summary stats)
export const getApprovedReviews = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = { status: REVIEW_STATUS.APPROVED };

  if (category && category !== "All") {
    filter.treatmentCategory = category;
    filter.treatmentConsented = true;
  }

  const [reviews, summary] = await Promise.all([
    Review.find(filter).sort({ publishedAt: -1, createdAt: -1 }),
    Review.getSummaryStats(),
  ]);

  res.status(200).send({ success: true, summary, reviews });
});

// POST /api/v1/reviews (Public - always saved as "pending" for moderation)
export const submitReview = asyncHandler(async (req, res) => {
  await Review.create({
    ...req.body,
    status: REVIEW_STATUS.PENDING,
  });

  res.status(201).send({
    success: true,
    message:
      "Thank you for your feedback. It has been queued for appointment verification and moderation.",
  });
});

// GET /api/v1/reviews/admin (Admin / Receptionist - includes private verification fields)
export const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};

  const reviews = await Review.find(filter)
    .select("+patientFullName +contactInfo +appointmentReference")
    .sort({ createdAt: -1 });

  res.status(200).send({ success: true, reviews });
});

// PATCH /api/v1/reviews/:id/moderate (Admin / Receptionist)
export const moderateReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    return next(new AppError("Review not found", 404));
  }

  review.status = req.body.status;
  review.moderatedBy = req.user._id;
  review.moderatedAt = new Date();
  if (req.body.displayName) review.displayName = req.body.displayName;
  if (req.body.source) review.source = req.body.source;
  if (req.body.status === REVIEW_STATUS.APPROVED && !review.publishedAt) {
    review.publishedAt = new Date();
  }

  await review.save();
  res.status(200).send({ success: true, review });
});

// DELETE /api/v1/reviews/:id (Admin)
export const deleteReview = asyncHandler(async (req, res, next) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return next(new AppError("Review not found", 404));
  res.status(200).send({ success: true, message: "Review deleted" });
});
