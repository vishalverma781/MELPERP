import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEye, FaSearch, FaCheck, FaTimes, FaMoneyBillWave } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

const ManageExpenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ totalAmount: 0, approvedAmount: 0, pendingAmount: 0, rejectedAmount: 0 });
  const [filters, setFilters] = useState({
    employeeName: "", startDate: "", endDate: "", category: "", status: "", projectSite: ""
  });
  const [rejectModal, setRejectModal] = useState({ isOpen: false, expenseId: null, reason: "" });
  const [viewModal, setViewModal] = useState({ isOpen: false, expense: null });

  useEffect(() => {
    fetchExpenses();
  }, [filters]);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem("token");
      const queryParams = new URLSearchParams(filters).toString();
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/expenses?${queryParams}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setExpenses(res.data.expenses);
        setSummary(res.data.summary);
      }
    } catch (error) {
      console.error("Error fetching all expenses:", error);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const updateStatus = async (id, status, reason = "") => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${import.meta.env.VITE_API_URL}/expenses/${id}/status`, { status, rejectionReason: reason }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchExpenses(); // Refresh list and summary
      if (status === "Rejected") {
        setRejectModal({ isOpen: false, expenseId: null, reason: "" });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    }
  };

  const SummaryCard = ({ title, amount, icon, colorClass }) => (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className={`text-2xl font-bold mt-1 ${colorClass}`}>₹{amount.toLocaleString()}</h3>
      </div>
      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-slate-50 text-slate-400">
        {icon}
      </div>
    </div>
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved": return "bg-emerald-100 text-emerald-700";
      case "Rejected": return "bg-rose-100 text-rose-700";
      default: return "bg-amber-100 text-amber-700";
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
        <div className="z-10 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">💸 Manage Expenses</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Review and manage employee expenses</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Expense" amount={summary.totalAmount} icon={<FaMoneyBillWave size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Approved" amount={summary.approvedAmount} icon={<FaCheck size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Pending" amount={summary.pendingAmount} icon={<FaSearch size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="Rejected" amount={summary.rejectedAmount} icon={<FaTimes size={24} />} colorClass="text-rose-600" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <input type="text" name="employeeName" placeholder="Employee Name" value={filters.employeeName} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <select name="category" value={filters.category} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Categories</option>
            <option value="Travel">Travel</option>
            <option value="Food">Food</option>
            <option value="Material">Material</option>
            <option value="Lodging">Lodging</option>
            <option value="Other">Other</option>
          </select>
          <select name="status" value={filters.status} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <input type="text" name="projectSite" placeholder="Project/Site" value={filters.projectSite} onChange={handleFilterChange} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-800 text-white text-sm sm:text-base">
                <th className="p-2 text-left">Employee</th>
                <th className="p-2 text-left">Date</th>
                <th className="p-2 text-left">Category</th>
                <th className="p-2 text-left">Project/Site</th>
                <th className="p-2 text-left">Amount</th>
                <th className="p-2 text-left">Status</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length > 0 ? expenses.map((exp) => (
                <tr key={exp._id} className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm">
                  <td className="p-2 font-medium">{exp.employeeName}</td>
                  <td className="p-2">{new Date(exp.expenseDate).toLocaleDateString()}</td>
                  <td className="p-2">{exp.expenseCategory}</td>
                  <td className="p-2">{exp.projectSite}</td>
                  <td className="p-2 font-semibold text-slate-800">₹{exp.amount}</td>
                  <td className="p-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusColor(exp.status)}`}>
                      {exp.status}
                    </span>
                  </td>
                  <td className="p-2 text-center flex items-center justify-center gap-2">
                    <button onClick={() => setViewModal({ isOpen: true, expense: exp })} className="text-blue-600 hover:text-blue-800" title="View Details">
                      <FaEye size={14} />
                    </button>
                    {exp.status === "Pending" && (
                      <>
                        <button onClick={() => updateStatus(exp._id, "Approved")} className="text-emerald-600 hover:text-emerald-800" title="Approve">
                          <FaCheck size={14} />
                        </button>
                        <button onClick={() => setRejectModal({ isOpen: true, expenseId: exp._id, reason: "" })} className="text-rose-600 hover:text-rose-800" title="Reject">
                          <FaTimes size={14} />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-500">No expenses found matching the criteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      <AnimatePresence>
        {rejectModal.isOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-lg font-bold text-slate-800">Reject Expense</h3>
                <button onClick={() => setRejectModal({ isOpen: false, expenseId: null, reason: "" })} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
              </div>
              <div className="p-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">Reason for Rejection</label>
                <textarea 
                  value={rejectModal.reason} 
                  onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
                  rows="3" 
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500" 
                  placeholder="Explain why this expense is rejected..."
                ></textarea>
                <div className="flex justify-end gap-3 mt-6">
                  <button onClick={() => setRejectModal({ isOpen: false, expenseId: null, reason: "" })} className="px-5 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                  <button onClick={() => updateStatus(rejectModal.expenseId, "Rejected", rejectModal.reason)} className="px-5 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-md shadow-rose-500/20 transition-all">Reject</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Expense Modal */}
      <AnimatePresence>
        {viewModal.isOpen && viewModal.expense && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setViewModal({ isOpen: false, expense: null })}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-lg font-bold text-slate-800">Expense Details</h3>
                <button onClick={() => setViewModal({ isOpen: false, expense: null })} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
              </div>
              <div className="p-6 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Employee Name</p>
                    <p className="text-slate-800 font-semibold">{viewModal.expense.employeeName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Expense Date</p>
                    <p className="text-slate-800 font-semibold">{new Date(viewModal.expense.expenseDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Category</p>
                    <p className="text-slate-800 font-semibold">{viewModal.expense.expenseCategory}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Amount</p>
                    <p className="text-blue-600 font-bold text-lg">₹{viewModal.expense.amount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Status</p>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-block mt-1 ${getStatusColor(viewModal.expense.status)}`}>
                      {viewModal.expense.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Project/Site</p>
                    <p className="text-slate-800 font-semibold">{viewModal.expense.projectSite || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Payment Mode</p>
                    <p className="text-slate-800 font-semibold">{viewModal.expense.paymentMode || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Bill/Invoice No.</p>
                    <p className="text-slate-800 font-semibold">{viewModal.expense.billNumber || "N/A"}</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Description</p>
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 text-sm text-slate-700">
                    {viewModal.expense.description || "No description provided."}
                  </div>
                </div>

                {viewModal.expense.status === "Rejected" && viewModal.expense.rejectionReason && (
                  <div className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-100">
                    <p className="text-xs text-rose-600 font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                      <FaTimes /> Rejection Reason
                    </p>
                    <p className="text-sm text-rose-800">{viewModal.expense.rejectionReason}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-2">Bill Attachment</p>
                  {viewModal.expense.billAttachment ? (
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center p-2">
                      {viewModal.expense.billAttachment.match(/\.(jpeg|jpg|gif|png)$/i) != null ? (
                        <img 
                          src={`${import.meta.env.VITE_API_URL.replace('/api', '')}/uploads/${viewModal.expense.billAttachment}`} 
                          alt="Bill" 
                          className="max-w-full max-h-[300px] object-contain rounded-lg shadow-sm"
                        />
                      ) : (
                        <div className="p-8 text-center flex flex-col items-center">
                          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3">
                            <FaEye size={24} />
                          </div>
                          <p className="text-slate-700 font-medium mb-2">Document File</p>
                          <a 
                            href={`${import.meta.env.VITE_API_URL.replace('/api', '')}/uploads/${viewModal.expense.billAttachment}`}
                            target="_blank" 
                            rel="noreferrer"
                            className="text-blue-600 hover:text-blue-700 hover:underline text-sm font-semibold"
                          >
                            Click here to view document
                          </a>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-50 border border-slate-200 border-dashed rounded-xl text-center text-slate-400">
                      No bill attached
                    </div>
                  )}
                </div>

                <div className="mt-8 flex justify-end">
                  <button 
                    onClick={() => setViewModal({ isOpen: false, expense: null })}
                    className="px-6 py-2.5 bg-slate-800 text-white font-semibold rounded-xl hover:bg-slate-700 transition-colors shadow-md"
                  >
                    Close Details
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageExpenses;
