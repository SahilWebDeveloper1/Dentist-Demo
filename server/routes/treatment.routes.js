import { Router } from "express";
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getTreatments,
    getTreatmentBySlug,
    createTreatment,
    updateTreatment,
    deleteTreatment,
} from "../controllers/treatmentController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import {
    createCategorySchema,
    updateCategorySchema,
    createTreatmentSchema,
    updateTreatmentSchema,
} from "../validators/treatment.validator.js";
import { USER_ROLES } from "../models/User.js";
import { parseMultipartJson } from "../middlewares/parseMultipartJson.js";

const router = Router();

const parseTreatmentFields = parseMultipartJson([
    "faqs",
    "benefits",
    "procedureSteps",
    "recoveryGuidelines",
    "relatedTreatments",
    "relatedCases",
]);

// Categories
router.get("/categories", getCategories);
router.post("/categories", protect, restrictTo(USER_ROLES.ADMIN), upload.single("image"), parseTreatmentFields, validate(createCategorySchema),
    createCategory);
router.patch("/categories/:id", protect, restrictTo(USER_ROLES.ADMIN), upload.single("image"), parseTreatmentFields,
    validate(updateCategorySchema),
    updateCategory
);
router.delete("/categories/:id", protect, restrictTo(USER_ROLES.ADMIN), deleteCategory);

// Treatments
router.get("/", getTreatments);
router.get("/:slug", getTreatmentBySlug);

router.post("/", protect, restrictTo(USER_ROLES.ADMIN), upload.single("image"), parseTreatmentFields, validate(createTreatmentSchema),
    createTreatment
);

router.patch("/:id", protect, restrictTo(USER_ROLES.ADMIN), upload.single("image"), parseTreatmentFields, validate(updateTreatmentSchema),
    updateTreatment
);

router.delete("/:id", protect, restrictTo(USER_ROLES.ADMIN), deleteTreatment);

export default router;
