import Employee from "../model/EmployeeModel.js";
import { createNotification } from "./notificationController.js";
import jwt from "jsonwebtoken";
import { dotenvVar } from "../config.js";
import fs from "fs";

// ================== GET ALL EMPLOYEES ==================
export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ================== GET SINGLE EMPLOYEE ==================
export const getEmployeeById = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json(employee);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ================== ADD EMPLOYEE ==================
export const addEmployee = async (req, res) => {
  try {
    const data = { ...req.body };

    // ✅ Required fields check
    if (!data.fullName || !data.username || !data.email || !data.password) {
      return res.status(400).json({ message: "Full name, username, email & password are required" });
    }

    // ✅ Trim username
    if (data.username) data.username = data.username.trim();

    // ✅ Profile pic and Document handling (Persist as Base64 in MongoDB so it never gets lost on deploy)
    if (req.files) {
      if (req.files.profilePic && req.files.profilePic[0]) {
        try {
          const file = req.files.profilePic[0];
          const fileBuffer = file.buffer || (file.path ? fs.readFileSync(file.path) : null);
          if (fileBuffer) {
            const mime = file.mimetype || "image/jpeg";
            data.profilePic = `data:${mime};base64,${fileBuffer.toString("base64")}`;
          }
        } catch (e) {
          console.error("ProfilePic read error:", e);
        }
      }
      if (req.files.document && req.files.document[0]) {
        try {
          const doc = req.files.document[0];
          const docBuffer = doc.buffer || (doc.path ? fs.readFileSync(doc.path) : null);
          if (docBuffer) {
            const mime = doc.mimetype || "application/octet-stream";
            data.document = `data:${mime};base64,${docBuffer.toString("base64")}`;
          }
        } catch (e) {
          console.error("Document read error:", e);
        }
      }
    }

    if (req.body.profilePicBase64) {
      data.profilePic = req.body.profilePicBase64;
    }

    // ✅ Date formatting
    if (data.dob) data.dob = new Date(data.dob);
    if (data.joinDate) data.joinDate = new Date(data.joinDate);

    // ✅ Save employee (password plain text hi rahega)
    const employee = new Employee(data);
    await employee.save();

    // Trigger Notification
    await createNotification(`New employee added: ${data.fullName}`, "EMPLOYEE_ADD");

    res.status(201).json({ message: "Employee added successfully", employee });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ================== UPDATE EMPLOYEE ==================
export const updateEmployee = async (req, res) => {
  try {
    const updates = { ...req.body };

    // ✅ Profile pic and Document handling (Persist as Base64 in MongoDB so it never gets lost on deploy)
    if (req.files) {
      if (req.files.profilePic && req.files.profilePic[0]) {
        try {
          const file = req.files.profilePic[0];
          const fileBuffer = file.buffer || (file.path ? fs.readFileSync(file.path) : null);
          if (fileBuffer) {
            const mime = file.mimetype || "image/jpeg";
            updates.profilePic = `data:${mime};base64,${fileBuffer.toString("base64")}`;
          }
        } catch (e) {
          console.error("ProfilePic update error:", e);
        }
      }
      if (req.files.document && req.files.document[0]) {
        try {
          const doc = req.files.document[0];
          const docBuffer = doc.buffer || (doc.path ? fs.readFileSync(doc.path) : null);
          if (docBuffer) {
            const mime = doc.mimetype || "application/octet-stream";
            updates.document = `data:${mime};base64,${docBuffer.toString("base64")}`;
          }
        } catch (e) {
          console.error("Document update error:", e);
        }
      }
    }

    if (req.body.profilePicBase64) {
      updates.profilePic = req.body.profilePicBase64;
    }

    const employee = await Employee.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!employee) return res.status(404).json({ message: "Employee not found" });

    res.status(200).json({ message: "Employee updated successfully", employee });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ================== UPDATE EMPLOYEE PHOTO (Base64 in MongoDB) ==================
export const updateEmployeePhoto = async (req, res) => {
  try {
    const { id } = req.params;
    let photoData = null;

    if (req.files && req.files.profilePic && req.files.profilePic[0]) {
      const file = req.files.profilePic[0];
      const buffer = file.buffer || (file.path ? fs.readFileSync(file.path) : null);
      if (buffer) {
        const mime = file.mimetype || "image/jpeg";
        photoData = `data:${mime};base64,${buffer.toString("base64")}`;
      }
    } else if (req.file) {
      const buffer = req.file.buffer || (req.file.path ? fs.readFileSync(req.file.path) : null);
      if (buffer) {
        const mime = req.file.mimetype || "image/jpeg";
        photoData = `data:${mime};base64,${buffer.toString("base64")}`;
      }
    } else if (req.body.profilePic) {
      photoData = req.body.profilePic;
    } else if (req.body.profilePicBase64) {
      photoData = req.body.profilePicBase64;
    }

    if (!photoData) {
      return res.status(400).json({ message: "No photo file provided" });
    }

    const employee = await Employee.findByIdAndUpdate(
      id,
      { profilePic: photoData },
      { new: true }
    );

    if (!employee) return res.status(404).json({ message: "Employee not found" });

    res.status(200).json(employee);
  } catch (error) {
    console.error("Error updating employee photo:", error);
    res.status(500).json({ message: "Failed to update employee photo", error: error.message });
  }
};

// ================== DELETE EMPLOYEE ==================
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Toggle Employee Status
export const toggleEmployeeStatus = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    employee.isActive = !employee.isActive;
    await employee.save();

    res.status(200).json({ message: `Employee status updated to ${employee.isActive ? 'Active' : 'Inactive'}`, isActive: employee.isActive });
  } catch (error) {
    res.status(500).json({ message: "Error toggling employee status", error });
  }
};

// ================== EMPLOYEE LOGIN ==================
export const loginEmployee = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password)
      return res.status(400).json({ message: "Username/Email and password are required" });

    const employee = await Employee.findOne({
      $or: [{ username: identifier.trim() }, { email: identifier.trim() }],
    });

    if (!employee) return res.status(404).json({ message: "Employee not found" });

    const passwordMatch = employee.password === password || (await bcrypt.compare(password, employee.password).catch(() => false));
    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (employee.isActive === false) {
      return res.status(403).json({ message: "Account is inactive. Please contact admin." });
    }

    // ✅ Token generate karo (username + fullName add kiya)
    const secret = dotenvVar.JWT_SECRET || process.env.JWT_SECRET || "abcdefglo23@3s$%csmfmkfer";
    const token = jwt.sign(
      {
        id: employee._id,
        role: "Employee",
        username: employee.username,
        fullName: employee.fullName
      },
      secret,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      role: "Employee",
      token, // token me ab username & fullName hai
      user: employee._id,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};