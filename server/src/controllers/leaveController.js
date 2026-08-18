import LeaveRequest from "../models/LeaveRequest.js";
import Employee from "../models/Employee.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import {
  calculateTotalDays,
  findOverlappingLeave,
  deductBalance,
  restoreBalance,
  sanitizeBalance,
} from "../services/leaveService.js";
import { ALLOWED_STATUS_TRANSITIONS, LEAVE_TYPES } from "../constants/leaveConfig.js";

const startOfToday = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

const getOwnEmployee = async (userId) => {
  const employee = await Employee.findOne({ user: userId });
  if (!employee) throw new ApiError(404, "No employee profile linked to your account.");
  return employee;
};

export const getLeaves = asyncHandler(async (req, res, next) => {
  const {
    status,
    leaveType,
    employee,
    fromDate,
    toDate,
    page = 1,
    limit = 10,
  } = req.query;

  const filter = {};

  if (req.user.role === "Employee") {
    const me = await getOwnEmployee(req.user.id);
    filter.employee = me._id;
  } else if (employee) {
    filter.employee = employee;
  }

  if (status) filter.status = status;
  if (leaveType) filter.leaveType = leaveType;

  if (fromDate || toDate) {
    if (fromDate) filter.fromDate = { ...(filter.fromDate || {}), $gte: new Date(fromDate) };
    if (toDate) filter.toDate = { ...(filter.toDate || {}), $lte: new Date(toDate) };
  }

  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const total = await LeaveRequest.countDocuments(filter);
  const leaves = await LeaveRequest.find(filter)
    .populate("employee", "name employeeId department email")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  res.status(200).json({
    success: true,
    message: "Leave requests fetched successfully.",
    data: leaves,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const getLeave = asyncHandler(async (req, res, next) => {
  const leave = await LeaveRequest.findById(req.params.id)
    .populate("employee", "name employeeId department email")
    .populate("reviewedBy", "name email");
  if (!leave) return next(new ApiError(404, "Leave request not found."));

  if (req.user.role === "Employee" && leave.employee.user?.toString() !== req.user.id) {
    return next(new ApiError(403, "Access denied."));
  }

  res.status(200).json({ success: true, message: "Leave request fetched.", data: leave });
});

export const createLeave = asyncHandler(async (req, res, next) => {
  const { leaveType, fromDate, toDate, reason } = req.body;

  const from = new Date(fromDate);
  const to = new Date(toDate);
  if (from > to) return next(new ApiError(400, "From date cannot be after to date."));
  if (from < startOfToday())
    return next(new ApiError(400, "From date cannot be in the past."));

  const employee = await getOwnEmployee(req.user.id);

  const overlap = await findOverlappingLeave(employee._id, from, to);
  if (overlap) {
    return next(
      new ApiError(409, "You already have an overlapping leave request for these dates.")
    );
  }

  const totalDays = calculateTotalDays(from, to);

  const leave = await LeaveRequest.create({
    employee: employee._id,
    leaveType,
    fromDate: from,
    toDate: to,
    totalDays,
    reason,
  });

  const populated = await LeaveRequest.findById(leave._id).populate(
    "employee",
    "name employeeId department email"
  );

  res.status(201).json({
    success: true,
    message: "Leave request created successfully.",
    data: populated,
  });
});

export const updateLeave = asyncHandler(async (req, res, next) => {
  const leave = await LeaveRequest.findById(req.params.id);
  if (!leave) return next(new ApiError(404, "Leave request not found."));

  if (req.user.role === "Employee") {
    const me = await getOwnEmployee(req.user.id);
    if (leave.employee.toString() !== me._id.toString()) {
      return next(new ApiError(403, "You can only edit your own leave requests."));
    }
    if (leave.status !== "Pending") {
      return next(new ApiError(400, "Only pending requests can be edited."));
    }
  }

  const { leaveType, fromDate, toDate, reason } = req.body;
  const updates = {};
  if (leaveType) updates.leaveType = leaveType;
  if (reason) updates.reason = reason;

  let from = leave.fromDate;
  let to = leave.toDate;
  if (fromDate) from = new Date(fromDate);
  if (toDate) to = new Date(toDate);
  if (from > to) return next(new ApiError(400, "From date cannot be after to date."));

  const employee = await Employee.findById(leave.employee);
  const overlap = await findOverlappingLeave(employee._id, from, to, leave._id);
  if (overlap) {
    return next(new ApiError(409, "Updated dates overlap with another request."));
  }

  if (fromDate || toDate) {
    updates.fromDate = from;
    updates.toDate = to;
    updates.totalDays = calculateTotalDays(from, to);
  }

  const updated = await LeaveRequest.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate("employee", "name employeeId department email");

  res.status(200).json({
    success: true,
    message: "Leave request updated successfully.",
    data: updated,
  });
});

export const deleteLeave = asyncHandler(async (req, res, next) => {
  const leave = await LeaveRequest.findById(req.params.id);
  if (!leave) return next(new ApiError(404, "Leave request not found."));

  if (req.user.role === "Employee") {
    const me = await getOwnEmployee(req.user.id);
    if (leave.employee.toString() !== me._id.toString()) {
      return next(new ApiError(403, "You can only delete your own leave requests."));
    }
    if (leave.status !== "Pending") {
      return next(new ApiError(400, "Only pending requests can be deleted."));
    }
  }

  if (leave.status === "Approved") {
    const employee = await Employee.findById(leave.employee);
    restoreBalance(employee, leave.leaveType, leave.totalDays);
    employee.markModified("leaveBalance");
    await employee.save();
  }

  await LeaveRequest.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Leave request deleted successfully.",
    data: { id: req.params.id },
  });
});

export const updateLeaveStatus = asyncHandler(async (req, res, next) => {
  const { status, rejectionReason } = req.body;

  const leave = await LeaveRequest.findById(req.params.id);
  if (!leave) return next(new ApiError(404, "Leave request not found."));

  if (!ALLOWED_STATUS_TRANSITIONS[leave.status]?.includes(status)) {
    return next(
      new ApiError(400, `Cannot change status from ${leave.status} to ${status}.`)
    );
  }

  if (status === "Rejected") {
    leave.status = "Rejected";
    leave.rejectionReason = rejectionReason || "";
    leave.reviewedBy = req.user.id;
    leave.reviewedAt = new Date();
  } else if (status === "Approved") {
    const employee = await Employee.findById(leave.employee);
    deductBalance(employee, leave.leaveType, leave.totalDays);
    employee.markModified("leaveBalance");
    await employee.save();
    leave.status = "Approved";
    leave.reviewedBy = req.user.id;
    leave.reviewedAt = new Date();
  }

  await leave.save();

  const populated = await LeaveRequest.findById(leave._id)
    .populate("employee", "name employeeId department email")
    .populate("reviewedBy", "name email");

  res.status(200).json({
    success: true,
    message: `Leave request ${status.toLowerCase()} successfully.`,
    data: populated,
  });
});
