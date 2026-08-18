import mongoose from "mongoose";
import dotenv from "dotenv";

import User from "./models/User.js";
import Employee from "./models/Employee.js";
import LeaveRequest from "./models/LeaveRequest.js";
import connectDB from "./config/db.js";
import {
  calculateTotalDays,
  deductBalance,
  sanitizeBalance,
} from "./services/leaveService.js";

dotenv.config();

const generateEmployeeId = async () => {
  let employeeId;
  let exists = true;
  while (exists) {
    employeeId = "EMP" + Math.floor(1000 + Math.random() * 9000);
    exists = await Employee.exists({ employeeId });
  }
  return employeeId;
};

const seed = async () => {
  await connectDB();

  console.log("Clearing existing data...");
  await User.deleteMany({});
  await Employee.deleteMany({});
  await LeaveRequest.deleteMany({});

  const demoUsers = [
    {
      name: "Alice Admin",
      email: "admin@demo.com",
      password: "Admin123",
      role: "Admin",
      department: "Administration",
      designation: "System Admin",
    },
    {
      name: "Mark Manager",
      email: "manager@demo.com",
      password: "Manager123",
      role: "Manager",
      department: "Engineering",
      designation: "Engineering Manager",
    },
    {
      name: "Eve Employee",
      email: "employee@demo.com",
      password: "Employee123",
      role: "Employee",
      department: "Engineering",
      designation: "Software Engineer",
    },
  ];

  const createdEmployees = [];

  for (const u of demoUsers) {
    const user = await User.create({
      name: u.name,
      email: u.email,
      password: u.password,
      role: u.role,
    });

    const employee = await Employee.create({
      user: user._id,
      employeeId: await generateEmployeeId(),
      name: u.name,
      email: u.email,
      phone: "1234567890",
      department: u.department,
      designation: u.designation,
      status: "Active",
    });

    createdEmployees.push(employee);
  }

  const extraEmployees = [
    {
      name: "Bob Developer",
      email: "bob@demo.com",
      department: "Engineering",
      designation: "Developer",
      status: "Active",
    },
    {
      name: "Carol HR",
      email: "carol@demo.com",
      department: "Human Resources",
      designation: "HR Specialist",
      status: "Active",
    },
    {
      name: "Dan Sales",
      email: "dan@demo.com",
      department: "Sales",
      designation: "Sales Executive",
      status: "Inactive",
    },
  ];

  for (const e of extraEmployees) {
    const employee = await Employee.create({
      employeeId: await generateEmployeeId(),
      name: e.name,
      email: e.email,
      phone: "9876543210",
      department: e.department,
      designation: e.designation,
      status: e.status,
    });
    createdEmployees.push(employee);
  }

  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  const seedLeave = async (employee, leaveType, fromDate, toDate, status, reviewer) => {
    const totalDays = calculateTotalDays(fromDate, toDate);
    const leave = await LeaveRequest.create({
      employee: employee._id,
      leaveType,
      fromDate,
      toDate,
      totalDays,
      reason: "Seeded leave request",
      status,
      reviewedBy: reviewer,
      reviewedAt: status === "Pending" ? undefined : new Date(),
    });
    if (status === "Approved") {
      deductBalance(employee, leaveType, totalDays);
      employee.markModified("leaveBalance");
      await employee.save();
    }
    return leave;
  };

  await seedLeave(
    createdEmployees[2],
    "Sick",
    yesterday,
    tomorrow,
    "Approved",
    createdEmployees[1].user
  );

  await seedLeave(
    createdEmployees[3],
    "Casual",
    nextWeek,
    new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
    "Pending"
  );

  await seedLeave(
    createdEmployees[4],
    "Earned",
    new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
    new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
    "Rejected",
    createdEmployees[0].user
  );

  console.log("Seed completed successfully.");
  console.log("Demo credentials:");
  console.log("  Admin:    admin@demo.com / Admin123");
  console.log("  Manager:  manager@demo.com / Manager123");
  console.log("  Employee: employee@demo.com / Employee123");

  mongoose.connection.close();
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
