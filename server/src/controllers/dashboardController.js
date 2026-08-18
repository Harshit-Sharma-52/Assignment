import Employee from "../models/Employee.js";
import LeaveRequest from "../models/LeaveRequest.js";
import { asyncHandler, ApiError } from "../utils/apiError.js";
import { sanitizeBalance } from "../services/leaveService.js";

const startOfToday = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};
const endOfToday = () => {
  const d = new Date();
  d.setUTCHours(23, 59, 59, 999);
  return d;
};

export const getDashboard = asyncHandler(async (req, res, next) => {
  if (req.user.role === "Employee") {
    const employee = await Employee.findOne({ user: req.user.id });
    if (!employee) return next(new ApiError(404, "Employee profile not found."));

    const base = { employee: employee._id };
    const [myTotal, myPending, myApproved, myRejected, recent, onLeaveNow] =
      await Promise.all([
        LeaveRequest.countDocuments(base),
        LeaveRequest.countDocuments({ ...base, status: "Pending" }),
        LeaveRequest.countDocuments({ ...base, status: "Approved" }),
        LeaveRequest.countDocuments({ ...base, status: "Rejected" }),
        LeaveRequest.find(base)
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("employee", "name employeeId department"),
        LeaveRequest.countDocuments({
          ...base,
          status: "Approved",
          fromDate: { $lte: endOfToday() },
          toDate: { $gte: startOfToday() },
        }),
      ]);

    return res.status(200).json({
      success: true,
      message: "Employee dashboard fetched.",
      data: {
        role: "Employee",
        totalLeaves: myTotal,
        pending: myPending,
        approved: myApproved,
        rejected: myRejected,
        currentlyOnLeave: onLeaveNow > 0,
        leaveBalance: sanitizeBalance(employee),
        recentLeaves: recent,
      },
    });
  }

  const isAdmin = req.user.role === "Admin";
  const [
    totalEmployees,
    totalLeaveRequests,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
    onLeaveIds,
    recent,
  ] = await Promise.all([
    Employee.countDocuments(),
    LeaveRequest.countDocuments(),
    LeaveRequest.countDocuments({ status: "Pending" }),
    LeaveRequest.countDocuments({ status: "Approved" }),
    LeaveRequest.countDocuments({ status: "Rejected" }),
    LeaveRequest.distinct("employee", {
      status: "Approved",
      fromDate: { $lte: endOfToday() },
      toDate: { $gte: startOfToday() },
    }),
    LeaveRequest.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("employee", "name employeeId department"),
  ]);

  res.status(200).json({
    success: true,
    message: "Dashboard statistics fetched.",
    data: {
      role: isAdmin ? "Admin" : "Manager",
      totalEmployees,
      totalLeaveRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      employeesCurrentlyOnLeave: onLeaveIds.length,
      pendingApprovals: pendingRequests,
      recentLeaves: recent,
    },
  });
});
