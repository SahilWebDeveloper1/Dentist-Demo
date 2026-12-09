import { Router } from "express";
import {
    getGalleryCases,
    createGalleryCase,
    updateGalleryCase,
    deleteGalleryCase,
} from "../controllers/galleryController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import {
    createGallerySchema,
    updateGallerySchema,
} from "../validators/gallery.validator.js";
import { USER_ROLES } from "../models/User.js";
import { parseMultipartJson } from "../middlewares/parseMultipartJson.js";

const router = Router();

const parseGalleryFields = parseMultipartJson(["caseDetails", "tags"]);

const uploadBeforeAfter = upload.fields([
    { name: "beforeImage", maxCount: 1 },
    { name: "afterImage", maxCount: 1 },
]);

router.get("/", getGalleryCases);

router.post("/", protect, restrictTo(USER_ROLES.ADMIN), uploadBeforeAfter, parseGalleryFields, validate(createGallerySchema),
    createGalleryCase
);

router.patch("/:id", protect, restrictTo(USER_ROLES.ADMIN), uploadBeforeAfter, parseGalleryFields, validate(updateGallerySchema),
    updateGalleryCase
);

router.delete("/:id", protect, restrictTo(USER_ROLES.ADMIN), deleteGalleryCase);

export default router;
