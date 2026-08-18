import Employee from "../models/Employee.js";
import User from "../models/User.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { generateToken } from "../utils/jwt.js";
import { sanitizeBalance } from "../services/leaveService.js";

const generateEmployeeId = async () => {
  let employeeId;
  let exists = true;
  while (exists) {
    employeeId = "EMP" + Math.floor(1000 + Math.random() * 9000);
    exists = await Employee.exists({ employeeId });
  }
  return employeeId;
};

const serialize = (emp) => {
  const obj = emp.toObject();
  obj.leaveBalance = sanitizeBalance(emp);
  return obj;
};

export const getEmployees = asyncHandler(async (req, res, next) => {
  const { search, department, status, page = 1, limit = 10 } = req.query;

  const filter = {};
  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [
      { name: regex },
      { email: regex },
      { employeeId: regex },
      { department: regex },
    ];
  }
  if (department) filter.department = department;
  if (status) filter.status = status;

  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const total = await Employee.countDocuments(filter);
  const employees = await Employee.find(filter)
    .populate("user", "name email role isActive")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  res.status(200).json({
    success: true,
    message: "Employees fetched successfully.",
    data: employees.map(serialize),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

export const getEmployee = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findById(req.params.id).populate(
    "user",
    "name email role isActive"
  );
  if (!employee) return next(new ApiError(404, "Employee not found."));
  res.status(200).json({
    success: true,
    message: "Employee fetched successfully.",
    data: serialize(employee),
  });
});

export const createEmployee = asyncHandler(async (req, res, next) => {
  const {
    name,
    email,
    phone,
    department,
    designation,
    status,
    joiningDate,
    password,
  } = req.body;

  const existingEmployee = await Employee.findOne({ email: email.toLowerCase() });
  if (existingEmployee) {
    return next(new ApiError(409, "An employee with this email already exists."));
  }

  let user = null;
  if (password) {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return next(
        new ApiError(409, "A login account with this email already exists.")
      );
    }
    user = await User.create({ name, email, password, role: "Employee" });
  }

  const employee = await Employee.create({
    user: user ? user._id : undefined,
    employeeId: await generateEmployeeId(),
    name,
    email: email.toLowerCase(),
    phone: phone || "",
    department,
    designation: designation || "Staff",
    status: status || "Active",
    joiningDate: joiningDate || Date.now(),
  });

  const populated = await Employee.findById(employee._id).populate(
    "user",
    "name email role isActive"
  );

  res.status(201).json({
    success: true,
    message: "Employee created successfully.",
    data: serialize(populated),
  });
});

export const updateEmployee = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return next(new ApiError(404, "Employee not found."));

  const { name, email, phone, department, designation, status, joiningDate } =
    req.body;

  if (email && email.toLowerCase() !== employee.email) {
    const conflict = await Employee.findOne({ email: email.toLowerCase() });
    if (conflict) {
      return next(new ApiError(409, "Another employee uses this email."));
    }
  }

  const updates = {};
  if (name) updates.name = name;
  if (email) updates.email = email.toLowerCase();
  if (phone !== undefined) updates.phone = phone;
  if (department) updates.department = department;
  if (designation !== undefined) updates.designation = designation;
  if (status) updates.status = status;
  if (joiningDate) updates.joiningDate = joiningDate;

  const updated = await Employee.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate("user", "name email role isActive");

  res.status(200).json({
    success: true,
    message: "Employee updated successfully.",
    data: serialize(updated),
  });
});

export const deleteEmployee = asyncHandler(async (req, res, next) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return next(new ApiError(404, "Employee not found."));

  const hard = req.query.hard === "true" && req.user.role === "Admin";

  if (hard) {
    const hasLeaves = await Employee.model("LeaveRequest").exists({
      employee: employee._id,
    });
    if (hasLeaves) {
      return next(
        new ApiError(400, "Cannot hard-delete an employee with leave history.")
      );
    }
    if (employee.user) await User.findByIdAndDelete(employee.user);
    await Employee.findByIdAndDelete(employee._id);
    return res.status(200).json({
      success: true,
      message: "Employee permanently deleted.",
      data: { id: req.params.id },
    });
  }

  employee.status = "Inactive";
  await employee.save();
  if (employee.user) {
    await User.findByIdAndUpdate(employee.user, { isActive: false });
  }

  res.status(200).json({
    success: true,
    message: "Employee deactivated successfully.",
    data: { id: employee._id, status: "Inactive" },
  });
});
