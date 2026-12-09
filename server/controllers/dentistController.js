import Dentist from "../models/Dentist.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  uploadImageBuffer,
  deleteCloudinaryImage,
} from "../utils/cloudinaryUpload.js";

// GET /api/v1/dentists (Public)
export const getDentists = asyncHandler(async (req, res) => {
  const { specialization } = req.query;
  const filter = { isActive: true };
  if (specialization && specialization !== "All") {
    filter.specializations = specialization;
  }

  const dentists = await Dentist.find(filter).sort({
    displayOrder: 1,
    createdAt: 1,
  });

  res.status(200).send({ success: true, count: dentists.length, dentists });
});

// GET /api/v1/dentists/:slug (Public)
export const getDentistBySlug = asyncHandler(async (req, res, next) => {
  const dentist = await Dentist.findOne({
    slug: req.params.slug,
    isActive: true,
  });

  if (!dentist) {
    return next(new AppError("Dentist profile not found", 404));
  }

  const relatedDentists = await Dentist.find({
    _id: { $ne: dentist._id },
    isActive: true,
  })
    .sort({ displayOrder: 1 })
    .limit(3)
    .select("slug fullName designation qualifications experienceYears photo");

  res.status(200).send({ success: true, dentist, relatedDentists });
});

// POST /api/v1/dentists (Admin)
export const createDentist = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("Dentist profile photo is required", 400));
  }

  const photo = await uploadImageBuffer(req.file.buffer, "demo-dental/dentists");
  const dentist = await Dentist.create({ ...req.body, photo });

  res.status(201).send({ success: true, dentist });
});

// PATCH /api/v1/dentists/:id (Admin)
export const updateDentist = asyncHandler(async (req, res, next) => {
  const dentist = await Dentist.findById(req.params.id);
  if (!dentist) {
    return next(new AppError("Dentist not found", 404));
  }

  if (req.file) {
    await deleteCloudinaryImage(dentist.photo?.publicId);
    req.body.photo = await uploadImageBuffer(
      req.file.buffer,
      "demo-dental/dentists"
    );
  }

  Object.assign(dentist, req.body);
  await dentist.save();

  res.status(200).send({ success: true, dentist });
});

// DELETE /api/v1/dentists/:id (Admin)
export const deleteDentist = asyncHandler(async (req, res, next) => {
  const dentist = await Dentist.findById(req.params.id);
  if (!dentist) {
    return next(new AppError("Dentist not found", 404));
  }

  await deleteCloudinaryImage(dentist.photo?.publicId);
  await dentist.deleteOne();

  res.status(200).send({ success: true, message: "Dentist deleted" });
});
