import { body, param, query, validationResult } from "express-validator";
import { ApiError } from "../utils/apiError.js";
import {
  ROLES,
  LEAVE_TYPES,
  LEAVE_STATUSES,
  EMPLOYEE_STATUSES,
} from "../constants/leaveConfig.js";

export const handleValidation = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return next(new ApiError(422, "Validation failed", errors));
  }
  next();
};

export const registerValidator = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").trim().isEmail().withMessage("A valid email is required"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("role").optional().isIn(ROLES).withMessage("Invalid role"),
  body("department").optional().trim().notEmpty(),
  handleValidation,
];

export const loginValidator = [
  body("email").trim().isEmail().withMessage("A valid email is required"),
  body("password").notEmpty().withMessage("Password is required"),
  handleValidation,
];

export const createEmployeeValidator = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").trim().isEmail().withMessage("A valid email is required"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("phone").optional().trim(),
  body("designation").optional().trim(),
  body("status").optional().isIn(EMPLOYEE_STATUSES).withMessage("Invalid status"),
  body("password")
    .optional()
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  handleValidation,
];

export const updateEmployeeValidator = [
  body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").optional().trim().isEmail().withMessage("A valid email is required"),
  body("department")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Department cannot be empty"),
  body("status").optional().isIn(EMPLOYEE_STATUSES).withMessage("Invalid status"),
  handleValidation,
];

export const createLeaveValidator = [
  body("leaveType").isIn(LEAVE_TYPES).withMessage("Invalid leave type"),
  body("fromDate").isISO8601().withMessage("From date must be a valid date"),
  body("toDate").isISO8601().withMessage("To date must be a valid date"),
  body("reason")
    .trim()
    .isLength({ min: 4 })
    .withMessage("Reason must be at least 4 characters"),
  handleValidation,
];

export const updateLeaveValidator = [
  body("leaveType").optional().isIn(LEAVE_TYPES).withMessage("Invalid leave type"),
  body("fromDate").optional().isISO8601().withMessage("From date must be a valid date"),
  body("toDate").optional().isISO8601().withMessage("To date must be a valid date"),
  body("reason")
    .optional()
    .trim()
    .isLength({ min: 4 })
    .withMessage("Reason must be at least 4 characters"),
  handleValidation,
];

export const leaveStatusValidator = [
  body("status").isIn(LEAVE_STATUSES).withMessage("Invalid status"),
  body("rejectionReason")
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage("Rejection reason must be at least 3 characters"),
  handleValidation,
];

export const objectIdParam = (name) => [
  param(name).isMongoId().withMessage(`Invalid ${name}`),
  handleValidation,
];

export const paginationValidator = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be >= 1"),
  query("limit").optional().isInt({ min: 1 }).withMessage("Limit must be a positive integer"),
  handleValidation,
];
