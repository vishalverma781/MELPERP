import express from "express";
import {
  createTask,
  getAllTasks,
  getEmployeeTasks,
  updateTaskStatus,
  deleteTask,
} from "../controller/taskController.js";
import authMiddleware from "../middleware/authMiddeleware.js";

const router = express.Router();

// Admin routes
router.post("/create", createTask);
router.get("/all", getAllTasks);
router.delete("/delete/:id", deleteTask);

// Employee routes
router.get("/my-tasks", authMiddleware, getEmployeeTasks);
router.put("/update/:id", updateTaskStatus);

export default router;
