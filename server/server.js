import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv'
import helmet from 'helmet'
import cookieParser from "cookie-parser";
import morgan from "morgan";

import connectDB from './config/db.js';
import { AppError } from "./utils/AppError.js";
import { apiLimiter } from "./middlewares/rateLimiter.js";

import authRoutes from "./routes/auth.routes.js";
import dentistRoutes from "./routes/dentist.routes.js";
import treatmentRoutes from "./routes/treatment.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import galleryRoutes from "./routes/gallery.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import blogRoutes from "./routes/blog.routes.js";
import clinicRoutes from "./routes/clinic.routes.js";

dotenv.config()
connectDB()

const app = express();

// Security & Core Middleware
app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});

// Rate limit + API Routes
app.use("/api", apiLimiter);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/dentists", dentistRoutes);
app.use("/api/v1/treatments", treatmentRoutes);
app.use("/api/v1/appointments", appointmentRoutes);
app.use("/api/v1/gallery", galleryRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/blog", blogRoutes);
app.use("/api/v1", clinicRoutes);

// 404 for unmatched routes
app.use((req, _res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl}`, 404));
});

// Global Error Handler
app.use((err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((v) => v.message)
      .join(", ");
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.name === "MulterError") {
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;