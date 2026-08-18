import express from "express";
import {
  getLeaves,
  getLeave,
  createLeave,
  updateLeave,
  deleteLeave,
  updateLeaveStatus,
} from "../controllers/leaveController.js";
import { authMiddleware } from "../middleware/auth.js";
import { authorizeRoles } from "../middleware/authorize.js";
import {
  createLeaveValidator,
  updateLeaveValidator,
  leaveStatusValidator,
  paginationValidator,
  objectIdParam,
} from "../validators/index.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", paginationValidator, getLeaves);
router.post("/", createLeaveValidator, createLeave);
router.get("/:id", ...objectIdParam("id"), getLeave);
router.put("/:id", ...objectIdParam("id"), updateLeaveValidator, updateLeave);
router.delete("/:id", ...objectIdParam("id"), deleteLeave);
router.patch(
  "/:id/status",
  authorizeRoles("Admin", "Manager"),
  ...objectIdParam("id"),
  leaveStatusValidator,
  updateLeaveStatus
);

export default router;
