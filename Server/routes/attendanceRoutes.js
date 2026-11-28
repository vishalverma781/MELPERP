import express from "express";
import {
  getAllAttendance,
  createAttendance,
  getMyTodayAttendance,
  checkInAttendance,
  checkOutAttendance,
  updateAttendanceStatus,
  filterAttendance,
} from "../controller/attendanceController.js";

const router = express.Router();

// GET all attendance records
router.get("/", getAllAttendance);

// GET logged in user's today attendance status
router.get("/my-today", getMyTodayAttendance);

// POST create attendance record (Admin manual)
router.post("/", createAttendance);

// POST check-in attendance
router.post("/check-in", checkInAttendance);

// PUT check-out attendance
router.put("/check-out", checkOutAttendance);

// PATCH update attendance status by ID
router.patch("/:id", updateAttendanceStatus);
router.get("/filter", filterAttendance);

export default router;
