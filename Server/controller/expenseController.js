import Expense from "../model/ExpenseModel.js";
import Employee from "../model/EmployeeModel.js";

// @desc    Add a new expense
// @route   POST /api/expenses
// @access  Private (Employee)
export const addExpense = async (req, res) => {
  try {
    const { expenseDate, expenseCategory, amount, description, projectSite, paymentMode, billNumber } = req.body;
    
    // Check if employee exists
    const employeeId = req.user.id || req.user._id;
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, message: "Employee not found" });
    }

    let billAttachment = "";
    if (req.file) {
      billAttachment = req.file.filename;
    }

    const newExpense = new Expense({
      employeeId: employeeId,
      employeeName: employee.fullName,
      expenseDate,
      expenseCategory,
      amount,
      description,
      projectSite,
      paymentMode,
      billNumber,
      billAttachment
    });

    await newExpense.save();
    res.status(201).json({ success: true, message: "Expense added successfully", expense: newExpense });
  } catch (error) {
    console.error("Error adding expense:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get expenses for the logged-in employee
// @route   GET /api/expenses/my-expenses
// @access  Private (Employee)
export const getMyExpenses = async (req, res) => {
  try {
    const employeeId = req.user.id || req.user._id;
    const expenses = await Expense.find({ employeeId }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, expenses });
  } catch (error) {
    console.error("Error fetching my expenses:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Get all expenses (Admin) with filtering
// @route   GET /api/expenses
// @access  Private (Admin)
export const getAllExpenses = async (req, res) => {
  try {
    const { employeeName, startDate, endDate, category, status, projectSite } = req.query;
    
    let query = {};
    
    if (employeeName) {
      query.employeeName = { $regex: employeeName, $options: "i" };
    }
    if (startDate && endDate) {
      query.expenseDate = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    if (category) {
      query.expenseCategory = category;
    }
    if (status) {
      query.status = status;
    }
    if (projectSite) {
      query.projectSite = { $regex: projectSite, $options: "i" };
    }

    const expenses = await Expense.find(query).sort({ createdAt: -1 });
    
    // Summary
    const totalAmount = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const approvedAmount = expenses.filter(e => e.status === "Approved").reduce((acc, curr) => acc + curr.amount, 0);
    const pendingAmount = expenses.filter(e => e.status === "Pending").reduce((acc, curr) => acc + curr.amount, 0);
    const rejectedAmount = expenses.filter(e => e.status === "Rejected").reduce((acc, curr) => acc + curr.amount, 0);

    res.status(200).json({ 
      success: true, 
      expenses, 
      summary: { totalAmount, approvedAmount, pendingAmount, rejectedAmount }
    });
  } catch (error) {
    console.error("Error fetching all expenses:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// @desc    Approve or Reject Expense
// @route   PUT /api/expenses/:id/status
// @access  Private (Admin)
export const updateExpenseStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    
    if (!["Approved", "Rejected", "Pending"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: "Expense not found" });
    }

    expense.status = status;
    if (status === "Rejected") {
      expense.rejectionReason = rejectionReason || "No reason provided";
    } else {
      expense.rejectionReason = "";
    }

    await expense.save();
    res.status(200).json({ success: true, message: `Expense ${status.toLowerCase()} successfully`, expense });
  } catch (error) {
    console.error("Error updating expense status:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
