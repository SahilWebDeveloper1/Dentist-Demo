import cloudinary from "../config/cloudinary.js";
import { AppError } from "./AppError.js";

export const uploadImageBuffer = (buffer, folder = "dental-demo") => {
  return new Promise((resolve, reject) => {
    if (!buffer) {
      return reject(new AppError("No image file provided", 400));
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) {
          return reject(new AppError("Image upload failed", 502));
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary delete failed:", err.message);
  }
};