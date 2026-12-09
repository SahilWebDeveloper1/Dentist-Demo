import TreatmentCategory from "../models/TreatmentCategory.js";
import Treatment from "../models/Treatment.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  uploadImageBuffer,
  deleteCloudinaryImage,
} from "../utils/cloudinaryUpload.js";

// ===== Categories =====
export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await TreatmentCategory.find({ }).sort({
    name: 1,
  });
  res.status(200).send({ success: true, categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.file) {
    payload.image = await uploadImageBuffer(
      req.file.buffer,
      "demo-dental/categories"
    );
  }
  const category = await TreatmentCategory.create(payload);
  res.status(201).send({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res, next) => {
  const category = await TreatmentCategory.findById(req.params.id);
  if (!category) return next(new AppError("Category not found", 404));

  if (req.file) {
    await deleteCloudinaryImage(category.image?.publicId);
    req.body.image = await uploadImageBuffer(
      req.file.buffer,
      "demo-dental/categories"
    );
  }

  Object.assign(category, req.body);
  await category.save();
  res.status(200).send({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res, next) => {
  const category = await TreatmentCategory.findById(req.params.id);
  if (!category) return next(new AppError("Category not found", 404));

  await deleteCloudinaryImage(category.image?.publicId);
  await category.deleteOne();
  res.status(200).send({ success: true, message: "Category deleted" });
});

// ===== Treatments =====
// GET /api/v1/treatments (Public)
export const getTreatments = asyncHandler(async (req, res) => {
  const { category, search, featured, popular } = req.query;
  const filter = { isOffered: true };

  if (category && category !== "All") filter.category = category;
  if (featured === "true") filter.isFeatured = true;
  if (popular === "true") filter.isPopular = true;
  if (search) filter.$text = { $search: search };

  const treatments = await Treatment.find(filter)
    .populate("category", "name slug")
    .select(
      "slug name category shortDescription image isFeatured isPopular isOffered"
    )
    .sort({ isFeatured: -1, name: 1 });

  res.status(200).send({ success: true, count: treatments.length, treatments });
});

// GET /api/v1/treatments/:slug (Public)
export const getTreatmentBySlug = asyncHandler(async (req, res, next) => {
  const treatment = await Treatment.findOne({
    slug: req.params.slug,
    isOffered: true,
  })
    .populate("category", "name slug")
    .populate(
      "responsibleDentist",
      "slug fullName designation qualifications credentials.dentalRegistration photo"
    )
    .populate("relatedTreatments", "slug name category image")
    .populate(
      "relatedCases",
      "caseId category treatmentName duration briefDescription beforeImage afterImage"
    );

  if (!treatment) {
    return next(new AppError("Treatment not found", 404));
  }

  res.status(200).send({ success: true, treatment });
});

// POST /api/v1/treatments (Admin)
export const createTreatment = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("Treatment image is required", 400));
  }

  const image = await uploadImageBuffer(
    req.file.buffer,
    "demo-dental/treatments"
  );
  const treatment = await Treatment.create({ ...req.body, image });

  res.status(201).send({ success: true, treatment });
});

// PATCH /api/v1/treatments/:id (Admin)
export const updateTreatment = asyncHandler(async (req, res, next) => {
  const treatment = await Treatment.findById(req.params.id);
  if (!treatment) return next(new AppError("Treatment not found", 404));

  if (req.file) {
    await deleteCloudinaryImage(treatment.image?.publicId);
    req.body.image = await uploadImageBuffer(
      req.file.buffer,
      "demo-dental/treatments"
    );
  }

  Object.assign(treatment, req.body);
  await treatment.save();

  res.status(200).send({ success: true, treatment });
});

// DELETE /api/v1/treatments/:id (Admin)
export const deleteTreatment = asyncHandler(async (req, res, next) => {
  const treatment = await Treatment.findById(req.params.id);
  if (!treatment) return next(new AppError("Treatment not found", 404));

  await deleteCloudinaryImage(treatment.image?.publicId);
  await treatment.deleteOne();

  res.status(200).send({ success: true, message: "Treatment deleted" });
});
