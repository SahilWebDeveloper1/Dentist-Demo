// middlewares/parseMultipartJson.js
export const parseMultipartJson = (fields = []) => (req, _res, next) => {
  if (!req.body || typeof req.body !== "object") return next();

  for (const field of fields) {
    const val = req.body[field];
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (
        (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
        (trimmed.startsWith("[") && trimmed.endsWith("]"))
      ) {
        try {
          req.body[field] = JSON.parse(trimmed);
        } catch {
          // Leave as-is so Zod returns a validation error
        }
      }
    }
  }

  for (const key of Object.keys(req.body)) {
    if (req.body[key] === "true") req.body[key] = true;
    else if (req.body[key] === "false") req.body[key] = false;
  }

  next();
};
