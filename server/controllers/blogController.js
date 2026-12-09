import BlogPost from "../models/BlogPost.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  uploadImageBuffer,
  deleteCloudinaryImage,
} from "../utils/cloudinaryUpload.js";

// GET /api/v1/blog (Public - published only)
export const getBlogPosts = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = { isPublished: true };

  if (category && category !== "All Articles") filter.category = category;
  if (search) filter.$text = { $search: search };

  const posts = await BlogPost.find(filter)
    .populate("medicalReviewer", "slug fullName qualifications")
    .select("-sections -references")
    .sort({ isFeatured: -1, publishedAt: -1 });

  res.status(200).send({ success: true, count: posts.length, posts });
});

// GET /api/v1/blog/:slug (Public)
export const getBlogPostBySlug = asyncHandler(async (req, res, next) => {
  const post = await BlogPost.findOne({
    slug: req.params.slug,
    isPublished: true,
  })
    .populate(
      "medicalReviewer",
      "slug fullName qualifications credentials.dentalRegistration"
    )
    .populate("relatedTreatments", "slug name category");

  if (!post) {
    return next(new AppError("Article not found", 404));
  }

  const relatedPosts = await BlogPost.find({
    _id: { $ne: post._id },
    isPublished: true,
  })
    .select("slug title category coverImage publishedAt")
    .sort({ publishedAt: -1 })
    .limit(3);

  res.status(200).send({ success: true, post, relatedPosts });
});

// POST /api/v1/blog (Admin / Editor)
export const createBlogPost = asyncHandler(async (req, res, next) => {
  const coverFile = req.files?.coverImage?.[0];
  if (!coverFile) {
    return next(new AppError("Cover image is required", 400));
  }

  const coverImage = await uploadImageBuffer(
    coverFile.buffer,
    "demo-dental/blog"
  );

  let inlineImage;
  if (req.files?.inlineImage?.[0]) {
    inlineImage = await uploadImageBuffer(
      req.files.inlineImage[0].buffer,
      "demo-dental/blog"
    );
  }

  const post = await BlogPost.create({
    ...req.body,
    coverImage,
    ...(inlineImage && { inlineImage }),
  });

  res.status(201).send({ success: true, post });
});

// PATCH /api/v1/blog/:id (Admin / Editor)
export const updateBlogPost = asyncHandler(async (req, res, next) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) return next(new AppError("Article not found", 404));

  if (req.files?.coverImage?.[0]) {
    await deleteCloudinaryImage(post.coverImage?.publicId);
    req.body.coverImage = await uploadImageBuffer(
      req.files.coverImage[0].buffer,
      "demo-dental/blog"
    );
  }

  if (req.files?.inlineImage?.[0]) {
    await deleteCloudinaryImage(post.inlineImage?.publicId);
    req.body.inlineImage = await uploadImageBuffer(
      req.files.inlineImage[0].buffer,
      "demo-dental/blog"
    );
  }

  Object.assign(post, req.body);
  await post.save();

  res.status(200).send({ success: true, post });
});

// DELETE /api/v1/blog/:id (Admin)
export const deleteBlogPost = asyncHandler(async (req, res, next) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) return next(new AppError("Article not found", 404));

  await Promise.all([
    deleteCloudinaryImage(post.coverImage?.publicId),
    deleteCloudinaryImage(post.inlineImage?.publicId),
  ]);
  await post.deleteOne();

  res.status(200).send({ success: true, message: "Article deleted" });
});
