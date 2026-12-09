import { Router } from "express";
import {
    createAppointmentRequest,
    cancelAppointmentByPatient,
    getAllAppointments,
    updateAppointmentStatus,
} from "../controllers/appointmentController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { publicFormLimiter } from "../middlewares/rateLimiter.js";
import { validate } from "../middlewares/validate.js";
import {
    createAppointmentSchema,
    cancelAppointmentSchema,
    updateAppointmentStatusSchema,
} from "../validators/appointment.validator.js";
import { USER_ROLES } from "../models/User.js";

const router = Router();

router.post("/", publicFormLimiter, validate(createAppointmentSchema), createAppointmentRequest);

router.post("/cancel", publicFormLimiter, validate(cancelAppointmentSchema), cancelAppointmentByPatient);

router.get("/", protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.RECEPTIONIST), getAllAppointments);

router.patch("/:id", protect, restrictTo(USER_ROLES.ADMIN, USER_ROLES.RECEPTIONIST),
    validate(updateAppointmentStatusSchema), updateAppointmentStatus);

export default router;
