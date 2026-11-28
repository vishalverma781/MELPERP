import React, { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { FaEye, FaTimes, FaTasks, FaSpinner, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [viewModal, setViewModal] = useState({ isOpen: false, task: null });

  const [filters, setFilters] = useState({ title: "", status: "" });
  const [summary, setSummary] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/tasks/my-tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching my tasks:", err);
    }
  };

  useEffect(() => {
    if (tasks.length > 0) {
      setSummary({
        total: tasks.length,
        pending: tasks.filter(t => t.status === "Pending").length,
        inProgress: tasks.filter(t => t.status === "In Progress").length,
        completed: tasks.filter(t => t.status === "Completed").length,
      });
    }
  }, [tasks]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${import.meta.env.VITE_API_URL}/tasks/update/${id}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      Swal.fire({
        icon: "success",
        title: "Status Updated! ✅",
        text: `Task status changed to ${newStatus}`,
        timer: 1500,
        showConfirmButton: false,
      });
      fetchMyTasks();
    } catch (err) {
      console.error("Error updating task status:", err);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: err?.response?.data?.message || "Failed to update task status",
        confirmButtonColor: "#ef4444",
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed": return "bg-emerald-100 text-emerald-700";
      case "In Progress": return "bg-blue-100 text-blue-700";
      default: return "bg-amber-100 text-amber-700";
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredTasks = tasks.filter((task) => {
    return (
      (filters.title === "" || task.title?.toLowerCase().includes(filters.title.toLowerCase())) &&
      (filters.status === "" || task.status?.toLowerCase().includes(filters.status.toLowerCase()))
    );
  });

  const SummaryCard = ({ title, count, icon, colorClass }) => (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className={`text-2xl font-bold mt-1 ${colorClass}`}>{count}</h3>
      </div>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-slate-50 text-slate-400">
        {icon}
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      
      {/* Header */}
      <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
        <div className="z-10 text-center sm:text-left flex items-center gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
            <FaTasks className="text-blue-600" /> My Tasks
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Manage and track your assigned tasks</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Tasks" count={summary.total} icon={<FaTasks size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Pending" count={summary.pending} icon={<FaExclamationCircle size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="In Progress" count={summary.inProgress} icon={<FaSpinner size={24} />} colorClass="text-indigo-600" />
        <SummaryCard title="Completed" count={summary.completed} icon={<FaCheckCircle size={24} />} colorClass="text-emerald-600" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input 
            type="text" 
            name="title" 
            placeholder="Search by Title" 
            value={filters.title} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-sm sm:text-base">
                <th className="p-4 font-semibold">Title</th>
                <th className="p-4 font-semibold hidden sm:table-cell">Due Date</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold hidden sm:table-cell">Update Status</th>
                <th className="p-4 font-semibold text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.length > 0 ? filteredTasks.map((task) => (
                <tr key={task._id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-sm font-medium text-slate-800">{task.title}</td>
                  <td className="p-4 text-sm text-slate-700 hidden sm:table-cell whitespace-nowrap">{new Date(task.dueDate).toLocaleDateString()}</td>
                  <td className="p-4 text-sm">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm hidden sm:table-cell">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusUpdate(task._id, e.target.value)}
                      className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white cursor-pointer text-slate-700 font-medium"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                  <td className="p-4 text-sm text-center">
                    <button 
                      onClick={() => setViewModal({ isOpen: true, task: task })} 
                      className="text-blue-600 hover:text-blue-800 transition"
                    >
                      <FaEye size={18} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500 text-sm">No tasks assigned right now.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===== View Details Modal ===== */}
      {viewModal.isOpen && viewModal.task && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-white">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">Task Details</h3>
              <button 
                onClick={() => setViewModal({ isOpen: false, task: null })}
                className="text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 rounded-full p-2 hover:bg-slate-100"
              >
                <FaTimes size={16} />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-semibold mb-1 uppercase tracking-wider">Title</p>
                  <p className="text-sm font-bold text-slate-800">{viewModal.task.title}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-xs text-slate-500 font-semibold mb-1 uppercase tracking-wider">Due Date</p>
                  <p className="text-sm font-bold text-slate-800">{new Date(viewModal.task.dueDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold mb-2 uppercase tracking-wider">Description</p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{viewModal.task.description}</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Status</p>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(viewModal.task.status)}`}>
                  {viewModal.task.status}
                </span>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Update Status</p>
                <select
                  value={viewModal.task.status}
                  onChange={(e) => {
                    handleStatusUpdate(viewModal.task._id, e.target.value);
                    setViewModal({ isOpen: false, task: null });
                  }}
                  className="border border-slate-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white font-medium"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyTasks;
