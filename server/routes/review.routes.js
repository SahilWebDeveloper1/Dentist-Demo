import { Router } from "express";
import {
    getApprovedReviews,
    submitReview,
    getAllReviewsAdmin,
    moderateReview,
    deleteReview,
} from "../controllers/reviewController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { publicFormLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import {
    createReviewSchema,
    moderateReviewSchema,
} from "../validators/review.validator.js";
import { USER_ROLES } from "../models/User.js";

const router = Router();

router.get("/", getApprovedReviews);
router.post("/", publicFormLimiter, validate(createReviewSchema), submitReview);

router.get("/admin", protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.RECEPTIONIST), getAllReviewsAdmin);

router.patch("/:id/moderate", protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.RECEPTIONIST),
    validate(moderateReviewSchema),
    moderateReview
);

router.delete("/:id", protect, restrictTo(USER_ROLES.ADMIN), deleteReview);

export default router;
