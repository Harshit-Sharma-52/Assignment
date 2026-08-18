import jwt from "jsonwebtoken";
import { ApiError } from "../utils/apiError.js";

export const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new ApiError(401, "Authentication required. Please log in."));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(new ApiError(401, "Authentication token missing."));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return next(new ApiError(401, "Invalid or expired token."));
  }
};
