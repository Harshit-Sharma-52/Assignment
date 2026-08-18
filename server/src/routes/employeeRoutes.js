import express from "express";
import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from "../controllers/employeeController.js";
import { authMiddleware } from "../middleware/auth.js";
import { authorizeRoles } from "../middleware/authorize.js";
import {
  createEmployeeValidator,
  updateEmployeeValidator,
  paginationValidator,
  objectIdParam,
} from "../validators/index.js";

const router = express.Router();

router.use(authMiddleware);

router.get(
  "/",
  authorizeRoles("Admin", "Manager"),
  paginationValidator,
  getEmployees
);
router.get("/:id", ...objectIdParam("id"), getEmployee);
router.post(
  "/",
  authorizeRoles("Admin", "Manager"),
  createEmployeeValidator,
  createEmployee
);
router.put(
  "/:id",
  authorizeRoles("Admin", "Manager"),
  ...objectIdParam("id"),
  updateEmployeeValidator,
  updateEmployee
);
router.delete(
  "/:id",
  authorizeRoles("Admin", "Manager"),
  ...objectIdParam("id"),
  deleteEmployee
);

export default router;
