import express from "express";
import {
  getAllNotifications,
  markAsRead,
  markAllAsRead,
  clearAllNotifications,
} from "../controller/notificationController.js";
import authMiddleware from "../middleware/authMiddeleware.js"; // Assuming authMiddleware exists

const router = express.Router();

// Route to get all notifications
router.get("/", authMiddleware, getAllNotifications);

// Route to mark all notifications as read
router.put("/read-all", authMiddleware, markAllAsRead);

// Route to clear all notifications
router.delete("/clear-all", authMiddleware, clearAllNotifications);

// Route to mark a single notification as read
router.put("/read/:id", authMiddleware, markAsRead);

export default router;
