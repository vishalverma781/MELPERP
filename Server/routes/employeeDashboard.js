import express from "express";
import auth from "../middleware/authMiddeleware.js";
import Attendance from "../model/attendanceModel.js";
import Leave from "../model/LeaveModel.js";
import TrackIssue from "../model/IssueModel.js";
import Payroll from "../model/PayrollModel.js";

const router = express.Router();

// ✅ Employee Dashboard Count API
router.get("/employee-counts", auth, async (req, res) => {
  try {
    const isEmployee = req.user?.role === "Employee";
    
    // Create filters based on the logged-in user
    const attFilter = isEmployee ? { markedBy: req.user.username } : {};
    const leaveFilter = isEmployee ? { appliedBy: req.user.id } : {};
    const issueFilter = isEmployee ? { reportedBy: req.user.id } : {};
    const payrollFilter = isEmployee ? { username: req.user.username } : {};

    const attendance = await Attendance.countDocuments(attFilter);
    const leaves = await Leave.countDocuments(leaveFilter);
    const trackIssues = await TrackIssue.countDocuments(issueFilter);
    const payrolls = await Payroll.countDocuments(payrollFilter);

    // ✅ Response
    res.json({
      attendance,
      leaves,
      trackIssues,
      payrolls,
    });
  } catch (error) {
    console.error("Error fetching employee dashboard counts:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
