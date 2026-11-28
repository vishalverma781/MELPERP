import express from "express";
import {
  addEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  loginEmployee,
  toggleEmployeeStatus,
  updateEmployeePhoto,
} from "../controller/employeeController.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// Toggle Employee Status
router.patch("/:id/toggle-status", toggleEmployeeStatus);

// Add Employee
router.post(
  "/",
  upload.fields([{ name: "profilePic", maxCount: 1 }, { name: "document", maxCount: 1 }]),
  addEmployee
);

// Get all Employees ✅
router.get("/", getEmployees);

// Get single Employee
router.get("/:id", getEmployeeById);

// Update Employee
router.put(
  "/:id",
  upload.fields([{ name: "profilePic", maxCount: 1 }, { name: "document", maxCount: 1 }]),
  updateEmployee
);

// Update Employee Photo specifically
router.put(
  "/:id/photo",
  upload.fields([{ name: "profilePic", maxCount: 1 }]),
  updateEmployeePhoto
);

// Delete Employee
router.delete("/:id", deleteEmployee);

// Employee Login
router.post("/login", loginEmployee);

export default router;
