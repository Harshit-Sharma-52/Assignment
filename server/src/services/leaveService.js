import LeaveRequest from "../models/LeaveRequest.js";
import { ApiError } from "../utils/apiError.js";
import { UNLIMITED_LEAVE_TYPES } from "../constants/leaveConfig.js";

export const calculateTotalDays = (fromDate, toDate) => {
  const start = new Date(fromDate);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(toDate);
  end.setUTCHours(0, 0, 0, 0);
  const diff = Math.round((end - start) / 86400000);
  return diff + 1;
};

export const findOverlappingLeave = async (
  employeeId,
  fromDate,
  toDate,
  excludeId = null
) => {
  const query = {
    employee: employeeId,
    status: { $in: ["Pending", "Approved"] },
    fromDate: { $lte: new Date(toDate) },
    toDate: { $gte: new Date(fromDate) },
  };
  if (excludeId) query._id = { $ne: excludeId };
  return LeaveRequest.findOne(query);
};

export const getBalance = (employee, leaveType) => {
  const value = employee.leaveBalance?.get?.(leaveType);
  return typeof value === "number" ? value : 0;
};

export const isUnlimited = (leaveType) =>
  UNLIMITED_LEAVE_TYPES.includes(leaveType);

export const deductBalance = (employee, leaveType, days) => {
  if (isUnlimited(leaveType)) return;
  const current = getBalance(employee, leaveType);
  if (current < days) {
    throw new ApiError(
      400,
      `Insufficient ${leaveType} leave balance. Available: ${current} day(s), requested: ${days} day(s).`
    );
  }
  employee.leaveBalance.set(leaveType, current - days);
};

export const restoreBalance = (employee, leaveType, days) => {
  if (isUnlimited(leaveType)) return;
  const current = getBalance(employee, leaveType);
  employee.leaveBalance.set(leaveType, current + days);
};

export const sanitizeBalance = (employee) => {
  const out = {};
  if (employee.leaveBalance && typeof employee.leaveBalance.get === "function") {
    for (const [k, v] of employee.leaveBalance.entries()) out[k] = v;
  }
  return out;
};
