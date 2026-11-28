import mongoose from "mongoose";

const ExpenseSchema = new mongoose.Schema({
  employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
  employeeName: { type: String, required: true },
  expenseDate: { type: Date, required: true },
  expenseCategory: { type: String, required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  projectSite: { type: String, required: true },
  paymentMode: { type: String, required: true },
  billNumber: { type: String },
  billAttachment: { type: String },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  rejectionReason: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.model("Expense", ExpenseSchema);
