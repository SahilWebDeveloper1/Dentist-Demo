import { AppError } from "../utils/AppError.js";

export const validate = (schema, target = "body") => {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => issue.message)
        .join(", ");
      return next(new AppError(message || "Validation failed", 400));
    }

    // Replace with Zod-sanitized/parsed data
    req[target] = result.data;
    next();
  };
};