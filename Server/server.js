import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import { dotenvVar, init } from "./config.js";

import authRoutes from "./routes/authRoutes.js";
import commonRoutes from "./routes/commonRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import departmentRoutes from "./routes/departmentRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import plazaRoutes from "./routes/PlazaRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import payrollRoutes from "./routes/payrollRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import employeeDashboardRoutes from "./routes/employeeDashboard.js";
import reportRoutes from "./routes/reportRoutes.js";

import emailRoutes from "./routes/emailRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// IISNode fix: strip /server.js from URL if present
app.use((req, res, next) => {
  if (req.url.startsWith('/server.js')) {
    req.url = req.url.replace('/server.js', '') || '/';
  }
  next();
});

// Middleware
app.use(cookieParser());

// JSON parsing
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// CORS
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost",
  "http://172.16.3.6",
  "http://172.16.3.6:5173",
  "http://172.16.3.6:5000",
  "http://172.16.3.6:3000",
  "http://192.168.1.50",
  "http://122.176.209.232",
  "http://122.176.209.232:5000",
  "http://122.176.209.232:3000",
  "http://employee.mahakalinfra.in",
  "https://employee.mahakalinfra.in",
  "http://mahakalinfra.in",
  "https://mahakalinfra.in",
  "http://erp.mahakalinfra.in",
  "https://erp.mahakalinfra.in",
  "http://mepl-erp.co.in",
  "https://mepl-erp.co.in",
  "https://122.176.115.189:8010",
  "http://122.176.115.189:8010"
];


app.use(
  cors({
    origin: function (origin, callback) {
      // Allow any origin dynamically so local IP (172.16.x.x, 192.168.x.x) & domains never get ERR_EMPTY_RESPONSE
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Database Connection Helper
let isConnected = false;
export const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  const uri = dotenvVar.MONGODB_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not defined");

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });
  console.log("Connected to MongoDB Atlas");
  if (!isConnected) {
    isConnected = true;
    try {
      await init();
    } catch (e) {
      console.error("Init error:", e);
    }
  }
};

// CRITICAL: Ensure DB is connected BEFORE any /api route is reached
app.use(async (req, res, next) => {
  const url = req.originalUrl || req.url || "";
  if (url.startsWith("/api") || req.path?.startsWith("/api")) {
    try {
      await connectDB();
    } catch (err) {
      console.error("Database connection error:", err);
      return res.status(500).json({
        error: "Database connection failed. Please check MongoDB Atlas Network Access (0.0.0.0/0).",
        details: err.message
      });
    }
  }
  next();
});

// Serve uploaded files reliably across all deployment environments
const uploadsDir = path.join(__dirname, "uploads");
try {
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (e) {
  // Read-only filesystem on Vercel is fine
}
app.use("/uploads", express.static(uploadsDir));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/api/uploads", express.static(uploadsDir));
app.use("/api/uploads", express.static(path.join(process.cwd(), "uploads")));

// Routes
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/user", authRoutes);
app.use("/api/superadmin", commonRoutes);
app.use("/api/admins", adminRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/plazas", plazaRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/allemployees", employeeRoutes);
app.use("/api/allroles", roleRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/payrolls", payrollRoutes);
app.use("/api/dashboard", employeeDashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/emails", emailRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/tasks", taskRoutes);

// API Root / Health Check
app.get("/", (req, res) => {
  res.json({ status: "success", message: "MahakalInfra ERP Backend API is live & running!" });
});

// Serve Frontend if available locally
const clientDist = path.join(__dirname, "../Client/erp/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.use("/erp-client", express.static(clientDist));
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

// Initial connection for persistent servers (local dev)
if (!process.env.VERCEL) {
  connectDB().catch((err) => console.error("Database connection error:", err));
}

// Start server (only listen if not in serverless execution or Vercel)
if (process.env.NODE_ENV !== "test" && !process.env.VERCEL) {
  app.listen(dotenvVar.PORT || 5000, () => {
    console.log("Server running on port", dotenvVar.PORT || 5000);
  });
}

export default app;
