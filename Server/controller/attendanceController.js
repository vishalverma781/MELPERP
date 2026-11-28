import Attendance from "../model/attendanceModel.js";
import Employee from "../model/EmployeeModel.js";
import { createNotification } from "./notificationController.js";
import jwt from "jsonwebtoken";

// ✅ GET attendance (by selected date or today's date)
export const getAllAttendance = async (req, res) => {
  try {
    const { date } = req.query; // frontend se aayegi date ?date=yyyy-MM-dd format me

    let startOfDay, endOfDay;

    if (date) {
      // 🗓 agar koi specific date bheji gayi ho
      startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
    } else {
      // 🕓 agar date nahi di gayi ho to default aaj ki date le
      startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
    }

    // ✅ filter only records within that day
    const records = await Attendance.find({
      date: { $gte: startOfDay, $lte: endOfDay },
    }).sort({ date: -1 });

    res.status(200).json(records);
  } catch (err) {
    console.error("Error fetching attendance:", err);
    res.status(500).json({
      message: "Failed to fetch attendance records",
      error: err.message,
    });
  }
};

// CREATE attendance (Admin manual entry)
export const createAttendance = async (req, res) => {
  try {
    const { fullName, status, date, markedBy, checkInTime, checkOutTime, location } = req.body;
    if (!fullName) {
      return res.status(400).json({ message: "Full name is required" });
    }

    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Find employee if exists
    const emp = await Employee.findOne({
      $or: [{ fullName: fullName }, { username: fullName }]
    });

    const newRecord = new Attendance({
      employeeId: emp ? emp._id : null,
      fullName: emp ? (emp.fullName || emp.username) : fullName,
      status: status || "Present",
      markedBy: markedBy || "Admin",
      date: targetDate,
      checkInTime: checkInTime ? new Date(checkInTime) : new Date(),
      checkOutTime: checkOutTime ? new Date(checkOutTime) : null,
      checkInLocation: location || null,
      checkInPhoto: req.body.checkInPhoto || req.body.photo || null,
      checkOutPhoto: req.body.checkOutPhoto || null,
    });

    await newRecord.save();
    return res.status(201).json(newRecord);
  } catch (err) {
    console.error("Error creating attendance:", err);
    return res.status(500).json({
      message: "Failed to create attendance record",
      error: err.message,
    });
  }
};

// GET logged-in user's today attendance status
export const getMyTodayAttendance = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized. Token missing." });
    }

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid token" });
    }

    const userId = decoded.id || decoded.user || decoded._id;
    let employee = null;
    if (userId) {
      employee = await Employee.findById(userId);
    }
    if (!employee && decoded.username) {
      employee = await Employee.findOne({ username: decoded.username });
    }

    const fullName = employee?.fullName || decoded.fullName || decoded.username;
    const username = decoded.username;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const orConditions = [{ fullName: fullName }];
    if (username) orConditions.push({ markedBy: username });
    if (employee?._id) orConditions.push({ employeeId: employee._id });

    const record = await Attendance.findOne({
      date: { $gte: startOfDay, $lte: endOfDay },
      $or: orConditions,
    });

    return res.status(200).json({
      hasRecord: !!record,
      checkedIn: !!record?.checkInTime,
      checkedOut: !!record?.checkOutTime,
      record: record || null,
    });
  } catch (err) {
    console.error("Error fetching today status:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// CHECK-IN attendance
export const checkInAttendance = async (req, res) => {
  try {
    let { fullName, status, date, location } = req.body;
    let markedBy = "Self";

    // ✅ Get user from JWT
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer "))
      return res.status(401).json({ message: "Unauthorized. Token missing." });

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid token" });
    }

    const userId = decoded.id || decoded.user || decoded._id;
    let employee = null;

    if (decoded.role === "Admin" || decoded.role === "SuperAdmin") {
      markedBy = decoded.username || "Admin";
      if (!fullName) fullName = decoded.fullName || decoded.username || "Admin";
    } else {
      if (userId) {
        employee = await Employee.findById(userId);
      }
      if (!employee && decoded.username) {
        employee = await Employee.findOne({ username: decoded.username });
      }

      if (employee) {
        fullName = employee.fullName || employee.username;
        markedBy = fullName;
      } else {
        fullName = decoded.fullName || decoded.username || req.body.markedBy || "Employee";
        markedBy = fullName;
      }
    }

    // ✅ Security check: Prevent duplicate attendance for the same day
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const orConditions = [{ fullName: fullName }];
    if (markedBy) orConditions.push({ markedBy: markedBy });
    if (employee?._id) orConditions.push({ employeeId: employee._id });

    const existingAttendance = await Attendance.findOne({
      date: { $gte: startOfDay, $lte: endOfDay },
      $or: orConditions,
    });

    if (existingAttendance) {
      return res.status(400).json({
        message: "Attendance already marked for today!",
        alreadyMarked: true,
        attendance: existingAttendance,
      });
    }

    const newAttendance = new Attendance({
      employeeId: employee ? employee._id : null,
      fullName: fullName,
      status: status || "Present",
      date: targetDate,
      markedBy,
      checkInTime: new Date(),
      checkInLocation: location || null,
      checkInPhoto: req.body.checkInPhoto || req.body.photo || null,
    });

    await newAttendance.save();

    // Trigger Notification
    try {
      await createNotification(
        `${fullName} checked in at ${new Date().toLocaleTimeString()}`,
        "ATTENDANCE"
      );
    } catch (notifErr) {
      console.warn("Notification error (non-fatal):", notifErr);
    }

    res.status(201).json({
      message: "Check-in successful",
      attendance: newAttendance,
    });
  } catch (err) {
    console.error("Error creating attendance:", err);
    res.status(500).json({
      message: "Failed to create check-in record",
      error: err.message,
    });
  }
};

// CHECK-OUT attendance
export const checkOutAttendance = async (req, res) => {
  try {
    let { location } = req.body;
    let fullName = null;
    let markedBy = null;

    // ✅ Get user from JWT
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer "))
      return res.status(401).json({ message: "Unauthorized. Token missing." });

    const token = authHeader.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: "Invalid token" });
    }

    const userId = decoded.id || decoded.user || decoded._id;
    let employee = null;

    if (decoded.role === "Admin" || decoded.role === "SuperAdmin") {
      markedBy = decoded.username || "Admin";
      fullName = decoded.fullName || decoded.username || "Admin";
    } else {
      if (userId) {
        employee = await Employee.findById(userId);
      }
      if (!employee && decoded.username) {
        employee = await Employee.findOne({ username: decoded.username });
      }

      if (employee) {
        fullName = employee.fullName || employee.username;
        markedBy = fullName;
      } else {
        fullName = decoded.fullName || decoded.username || "Employee";
        markedBy = fullName;
      }
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const orConditions = [{ fullName: fullName }];
    if (markedBy) orConditions.push({ markedBy: markedBy });
    if (employee?._id) orConditions.push({ employeeId: employee._id });

    const existingAttendance = await Attendance.findOne({
      date: { $gte: startOfDay, $lte: endOfDay },
      $or: orConditions,
    });

    if (!existingAttendance) {
      return res.status(400).json({ message: "You haven't checked in today yet!" });
    }

    if (existingAttendance.checkOutTime) {
      return res.status(400).json({
        message: "You have already checked out today!",
        alreadyCheckedOut: true,
        attendance: existingAttendance,
      });
    }

    existingAttendance.checkOutTime = new Date();
    existingAttendance.checkOutLocation = location || null;
    if (req.body.checkOutPhoto || req.body.photo) {
      existingAttendance.checkOutPhoto = req.body.checkOutPhoto || req.body.photo;
    }

    await existingAttendance.save();

    // Trigger Notification
    try {
      await createNotification(
        `${fullName} checked out at ${new Date().toLocaleTimeString()}`,
        "ATTENDANCE"
      );
    } catch (notifErr) {
      console.warn("Notification error (non-fatal):", notifErr);
    }

    res.status(200).json({
      message: "Check-out successful",
      attendance: existingAttendance,
    });
  } catch (err) {
    console.error("Error during check-out:", err);
    res.status(500).json({
      message: "Failed to process check-out",
      error: err.message,
    });
  }
};

// UPDATE attendance status
export const updateAttendanceStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatus = ["Present", "Absent", "On Leave", "WFH"];
    if (!status || !validStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid or missing status" });
    }

    const record = await Attendance.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true } // ✅ returns updated record & validates enum
    );

    if (!record) return res.status(404).json({ message: "Attendance record not found" });

    res.status(200).json(record);
  } catch (err) {
    console.error("Error updating attendance:", err);
    res.status(500).json({ message: "Failed to update attendance", error: err.message });
  }
};

// ✅ FILTER attendance by employee name, date range, and status
export const filterAttendance = async (req, res) => {
  try {
    const { fullName, startDate, endDate, status } = req.query;

    if (!fullName || !startDate || !endDate) {
      return res.status(400).json({ message: "Missing filters" });
    }

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    // 🔹 Build the query object
    const query = {
      fullName,
      date: { $gte: start, $lte: end },
    };

    // 🔹 Add status filter if provided and not "All Status"
    if (status && status !== "All Status") {
      query.status = status;
    }

    const records = await Attendance.find(query).sort({ date: -1 });

    res.status(200).json(records);
  } catch (err) {
    console.error("Error filtering attendance:", err);
    res.status(500).json({ message: "Server error" });
  }
};
