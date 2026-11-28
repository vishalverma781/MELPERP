import express from "express";
import { addExpense, getMyExpenses, getAllExpenses, updateExpenseStatus } from "../controller/expenseController.js";
import authMiddleware from "../middleware/authMiddeleware.js";
import upload from "../middleware/upload.js";

const router = express.Router();

// Routes for Employee
router.post("/", authMiddleware, upload.single("bill"), addExpense);
router.get("/my-expenses", authMiddleware, getMyExpenses);

// Routes for Admin
router.get("/", authMiddleware, getAllExpenses);
router.put("/:id/status", authMiddleware, updateExpenseStatus);

export default router;
