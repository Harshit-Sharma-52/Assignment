import User from "../models/User.js";
import Employee from "../models/Employee.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";
import { generateToken } from "../utils/jwt.js";
import { ROLES } from "../constants/leaveConfig.js";

const generateEmployeeId = async () => {
  let employeeId;
  let exists = true;
  while (exists) {
    employeeId = "EMP" + Math.floor(1000 + Math.random() * 9000);
    exists = await Employee.exists({ employeeId });
  }
  return employeeId;
};

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, department, phone, designation } =
    req.body;

  const userRole = role && ROLES.includes(role) ? role : "Employee";

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new ApiError(409, "User with this email already exists."));
  }

  const user = await User.create({
    name,
    email,
    password,
    role: userRole,
    isActive: true,
  });

  const employee = await Employee.create({
    user: user._id,
    employeeId: await generateEmployeeId(),
    name,
    email: email.toLowerCase(),
    phone: phone || "",
    department: department || "General",
    designation: designation || "Staff",
    status: "Active",
  });

  const token = generateToken({
    id: user._id,
    role: user.role,
    employeeId: employee._id,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully.",
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      employee: {
        id: employee._id,
        employeeId: employee.employeeId,
      },
    },
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password"
  );

  if (!user || !(await user.comparePassword(password))) {
    return next(new ApiError(401, "Invalid email or password."));
  }

  if (!user.isActive) {
    return next(
      new ApiError(403, "Your account is deactivated. Contact an administrator.")
    );
  }

  const employee = await Employee.findOne({ user: user._id });

  const token = generateToken({
    id: user._id,
    role: user.role,
    employeeId: employee ? employee._id : null,
  });

  res.status(200).json({
    success: true,
    message: "Login successful.",
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      employee: employee
        ? { id: employee._id, employeeId: employee.employeeId }
        : null,
    },
  });
});

export const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) return next(new ApiError(404, "User not found."));

  const employee = await Employee.findOne({ user: user._id });

  res.status(200).json({
    success: true,
    message: "Current user fetched.",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
      employee: employee || null,
    },
  });
});

export const logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});
