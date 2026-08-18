export const ROLES = ["Admin", "Manager", "Employee"];

export const LEAVE_TYPES = [
  "Casual",
  "Sick",
  "Earned",
  "Maternity",
  "Unpaid",
  "Other",
];

export const LEAVE_STATUSES = ["Pending", "Approved", "Rejected"];

export const EMPLOYEE_STATUSES = ["Active", "Inactive"];

// Leave types that do not consume a balance (unlimited).
export const UNLIMITED_LEAVE_TYPES = ["Unpaid"];

// Default annual leave entitlement per leave type (in days).
export const DEFAULT_LEAVE_BALANCES = {
  Casual: 8,
  Sick: 8,
  Earned: 12,
  Maternity: 90,
  Unpaid: 999,
  Other: 5,
};

export const buildDefaultLeaveBalance = () => ({ ...DEFAULT_LEAVE_BALANCES });

export const ALLOWED_STATUS_TRANSITIONS = {
  Pending: ["Approved", "Rejected"],
  Approved: [],
  Rejected: [],
};
