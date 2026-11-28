import Task from "../model/TaskModel.js";
import { createNotification } from "./notificationController.js";

// ================== CREATE TASK (ADMIN) ==================
export const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate } = req.body;

    if (!title || !description || !assignedTo || !dueDate) {
      return res.status(400).json({ msg: "Please fill all fields" });
    }

    const task = new Task({ title, description, assignedTo, dueDate });
    await task.save();

    // Notify employee
    await createNotification(`New task assigned: ${title}`, "TASK");

    res.status(201).json({ msg: "Task assigned successfully", task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// ================== GET ALL TASKS (ADMIN) ==================
export const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find().populate("assignedTo", "fullName department");
    res.status(200).json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// ================== GET TASKS FOR EMPLOYEE ==================
export const getEmployeeTasks = async (req, res) => {
  try {
    const userId = req.user.id; // From authMiddleware
    const tasks = await Task.find({ assignedTo: userId }).populate("assignedTo", "fullName");
    res.status(200).json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// ================== UPDATE TASK STATUS ==================
export const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const task = await Task.findById(id);
    if (!task) return res.status(404).json({ msg: "Task not found" });

    task.status = status;
    await task.save();

    res.status(200).json({ msg: "Task updated successfully", task });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

// ================== DELETE TASK (ADMIN) ==================
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByIdAndDelete(id);

    if (!task) return res.status(404).json({ msg: "Task not found" });

    res.status(200).json({ msg: "Task deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};
