import { Router } from "express";
import {
    login,
    refreshToken,
    logout,
    getMe,
    createStaffUser,
    changePassword,
    forgotPassword,
    resetPassword,
} from "../controllers/authController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { authLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import {
    loginSchema,
    createUserSchema,
    changePasswordSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
} from "../validators/auth.validator.js";
import { USER_ROLES } from "../models/User.js";

const router = Router();

router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/refresh", refreshToken);
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post("/reset-password/:token", authLimiter, validate(resetPasswordSchema), resetPassword);

router.use(protect);
router.post("/logout", logout);
router.get("/me", getMe);
router.patch("/change-password", validate(changePasswordSchema), changePassword);
router.post("/users", restrictTo(USER_ROLES.ADMIN), validate(createUserSchema), createStaffUser);

export default router;
