import Gallery from "../models/Gallery.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  uploadImageBuffer,
  deleteCloudinaryImage,
} from "../utils/cloudinaryUpload.js";

// GET /api/v1/gallery (Public - published & consented only)
export const getGalleryCases = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = {
    isPublished: true,
    "consent.photoPermission": true,
    "consent.publicDisplayPermission": true,
  };
  if (category && category !== "All Cases") filter.category = category;

  const cases = await Gallery.find(filter)
    .populate("dentistRef", "slug fullName")
    .populate("treatmentRef", "slug name")
    .sort({ displayOrder: 1, createdAt: -1 });

  res.status(200).send({ success: true, count: cases.length, cases });
});

// POST /api/v1/gallery (Admin / Editor)
export const createGalleryCase = asyncHandler(async (req, res, next) => {
  const beforeFile = req.files?.beforeImage?.[0];
  const afterFile = req.files?.afterImage?.[0];

  if (!beforeFile || !afterFile) {
    return next(
      new AppError("Both beforeImage and afterImage files are required", 400)
    );
  }

  const [beforeImage, afterImage] = await Promise.all([
    uploadImageBuffer(beforeFile.buffer, "demo-dental/gallery"),
    uploadImageBuffer(afterFile.buffer, "demo-dental/gallery"),
  ]);

  const galleryCase = await Gallery.create({
    ...req.body,
    beforeImage,
    afterImage,
  });

  res.status(201).send({ success: true, galleryCase });
});

// PATCH /api/v1/gallery/:id (Admin / Editor)
export const updateGalleryCase = asyncHandler(async (req, res, next) => {
  const galleryCase = await Gallery.findById(req.params.id);
  if (!galleryCase) {
    return next(new AppError("Gallery case not found", 404));
  }

  if (req.files?.beforeImage?.[0]) {
    await deleteCloudinaryImage(galleryCase.beforeImage?.publicId);
    req.body.beforeImage = await uploadImageBuffer(
      req.files.beforeImage[0].buffer,
      "demo-dental/gallery"
    );
  }

  if (req.files?.afterImage?.[0]) {
    await deleteCloudinaryImage(galleryCase.afterImage?.publicId);
    req.body.afterImage = await uploadImageBuffer(
      req.files.afterImage[0].buffer,
      "demo-dental/gallery"
    );
  }

  Object.assign(galleryCase, req.body);
  await galleryCase.save(); // Triggers pre("save") consent check

  res.status(200).send({ success: true, galleryCase });
});

// DELETE /api/v1/gallery/:id (Admin)
export const deleteGalleryCase = asyncHandler(async (req, res, next) => {
  const galleryCase = await Gallery.findById(req.params.id);
  if (!galleryCase) {
    return next(new AppError("Gallery case not found", 404));
  }

  await Promise.all([
    deleteCloudinaryImage(galleryCase.beforeImage?.publicId),
    deleteCloudinaryImage(galleryCase.afterImage?.publicId),
  ]);
  await galleryCase.deleteOne();

  res.status(200).send({ success: true, message: "Gallery case deleted" });
});
