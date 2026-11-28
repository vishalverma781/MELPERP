import express from "express";
import {
  applyLeave,
  getAllLeaves,
  getUserLeaves,
  updateLeaveStatus,
} from "../controller/leaveController.js";
import authenticateToken from "../middleware/authMiddeleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post("/apply", authenticateToken, upload.single("attachment"), applyLeave);
router.get("/all", authenticateToken, getAllLeaves);
router.get("/user", authenticateToken, getUserLeaves);
router.put("/update/:id", authenticateToken, updateLeaveStatus);

export default router;
