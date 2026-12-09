import { Router } from "express";
import {
    getDentists,
    getDentistBySlug,
    createDentist,
    updateDentist,
    deleteDentist,
} from "../controllers/dentistController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import { createDentistSchema, updateDentistSchema, } from "../validators/dentist.validator.js";
import { USER_ROLES } from "../models/User.js";
import { parseMultipartJson } from "../middlewares/parseMultipartJson.js";

const router = Router();

const parseDentistFields = parseMultipartJson([
  "credentials",
  "availability",
  "specializations",
  "languages",
]);

router.get("/", getDentists);
router.get("/:slug", getDentistBySlug);

router.post("/", protect, restrictTo(USER_ROLES.ADMIN), upload.single("photo"), parseDentistFields,
    validate(createDentistSchema), createDentist);

router.patch("/:id", protect, restrictTo(USER_ROLES.ADMIN), upload.single("photo"), parseDentistFields,
    validate(updateDentistSchema), updateDentist);

router.delete("/:id", protect, restrictTo(USER_ROLES.ADMIN), deleteDentist);

export default router;
