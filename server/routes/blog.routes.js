import { Router } from "express";
import {
    getBlogPosts,
    getBlogPostBySlug,
    createBlogPost,
    updateBlogPost,
    deleteBlogPost,
} from "../controllers/blogController.js";
import { protect, restrictTo } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import {
    createBlogSchema,
    updateBlogSchema,
} from "../validators/blog.validator.js";
import { USER_ROLES } from "../models/User.js";
import { parseMultipartJson } from "../middlewares/parseMultipartJson.js";

const router = Router();

const parseBlogFields = parseMultipartJson([
    "sections",
    "tags",
    "references",
    "relatedTreatments",
    "relatedPosts",
]);

const uploadBlogImages = upload.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "inlineImage", maxCount: 1 },
]);

router.get("/", getBlogPosts);
router.get("/:slug", getBlogPostBySlug);

router.post("/", protect, restrictTo(USER_ROLES.ADMIN), uploadBlogImages, parseBlogFields, validate(createBlogSchema), createBlogPost);

router.patch("/:id", protect, restrictTo(USER_ROLES.ADMIN), uploadBlogImages, parseBlogFields, validate(updateBlogSchema),
    updateBlogPost
);

router.delete("/:id", protect, restrictTo(USER_ROLES.ADMIN), deleteBlogPost);

export default router;
