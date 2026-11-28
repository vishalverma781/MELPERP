import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaPlus, FaEye, FaFileInvoiceDollar, FaCheckCircle, FaTimesCircle, FaHourglassHalf, FaTimes } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import CreatableSelect from 'react-select/creatable';

const MyExpenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewModal, setViewModal] = useState({ isOpen: false, expense: null });
  const [formData, setFormData] = useState({
    expenseDate: "",
    expenseCategory: "",
    amount: "",
    description: "",
    projectSite: "",
    paymentMode: "",
    billNumber: "",
  });
  const [billFile, setBillFile] = useState(null);

  const [filters, setFilters] = useState({ category: "", status: "" });
  const [summary, setSummary] = useState({ totalAmount: 0, pending: 0, approved: 0, rejected: 0 });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/expenses/my-expenses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setExpenses(res.data.expenses);
      }
    } catch (error) {
      console.error("Error fetching expenses:", error);
    }
  };

  useEffect(() => {
    if (expenses.length > 0) {
      const totalAmount = expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
      const pendingCount = expenses.filter(exp => exp.status === "Pending").length;
      const approvedCount = expenses.filter(exp => exp.status === "Approved").length;
      const rejectedCount = expenses.filter(exp => exp.status === "Rejected").length;

      setSummary({ totalAmount, pending: pendingCount, approved: approvedCount, rejected: rejectedCount });
    }
  }, [expenses]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setBillFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      if (billFile) {
        data.append("bill", billFile);
      }

      await axios.post(`${import.meta.env.VITE_API_URL}/expenses`, data, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" 
        }
      });
      
      setIsModalOpen(false);
      setFormData({
        expenseDate: "", expenseCategory: "", amount: "", description: "",
        projectSite: "", paymentMode: "", billNumber: ""
      });
      setBillFile(null);
      fetchExpenses();
      alert("Expense added successfully!");
    } catch (error) {
      console.error("Error submitting expense:", error);
      alert("Failed to submit expense");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved": return "bg-emerald-100 text-emerald-700";
      case "Rejected": return "bg-rose-100 text-rose-700";
      default: return "bg-amber-100 text-amber-700";
    }
  };

  const filteredExpenses = expenses.filter((exp) => {
    return (
      (filters.category === "" || exp.expenseCategory?.toLowerCase().includes(filters.category.toLowerCase())) &&
      (filters.status === "" || exp.status?.toLowerCase().includes(filters.status.toLowerCase()))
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
            <FaFileInvoiceDollar className="text-blue-600" /> My Expenses
          </h1>
        </div>
        <div className="z-10 mt-4 sm:mt-0 flex gap-4 items-center">
          <p className="text-slate-500 text-sm font-medium hidden sm:block mr-4">Manage and track your daily expenses</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-sm font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <FaPlus /> Add Expense
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Amount" count={`₹${summary.totalAmount.toLocaleString()}`} icon={<FaFileInvoiceDollar size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Pending" count={summary.pending} icon={<FaHourglassHalf size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="Approved" count={summary.approved} icon={<FaCheckCircle size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Rejected" count={summary.rejected} icon={<FaTimesCircle size={24} />} colorClass="text-rose-600" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input 
            type="text" 
            name="category" 
            placeholder="Search by Category" 
            value={filters.category} 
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
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-sm sm:text-base">
                <th className="p-4 font-semibold whitespace-nowrap">Date</th>
                <th className="p-4 font-semibold whitespace-nowrap">Category</th>
                <th className="p-4 font-semibold hidden sm:table-cell">Project/Site</th>
                <th className="p-4 font-semibold whitespace-nowrap">Amount</th>
                <th className="p-4 font-semibold whitespace-nowrap">Status</th>
                <th className="p-4 font-semibold text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.length > 0 ? filteredExpenses.map((exp, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-sm text-slate-700 whitespace-nowrap">{new Date(exp.expenseDate).toLocaleDateString()}</td>
                  <td className="p-4 text-sm font-medium text-slate-800 whitespace-nowrap">{exp.expenseCategory}</td>
                  <td className="p-4 text-sm text-slate-600 hidden sm:table-cell">{exp.projectSite}</td>
                  <td className="p-4 text-sm font-semibold text-slate-800 whitespace-nowrap">₹{exp.amount}</td>
                  <td className="p-4 text-sm">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusColor(exp.status)}`}>
                      {exp.status}
                    </span>
                    {exp.status === 'Rejected' && exp.rejectionReason && (
                      <p className="text-xs text-rose-500 mt-1 max-w-[150px] truncate" title={exp.rejectionReason}>
                        {exp.rejectionReason}
                      </p>
                    )}
                  </td>
                  <td className="p-4 text-sm text-center">
                    <button onClick={() => setViewModal({ isOpen: true, expense: exp })} className="text-blue-500 hover:text-blue-700 transition">
                      <FaEye size={18} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500">No expenses found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-lg font-bold text-slate-800">Add Daily Expense</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 font-bold text-xl">&times;</button>
              </div>
              <form onSubmit={handleSubmit} className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Expense Date</label>
                    <input type="date" name="expenseDate" value={formData.expenseDate} onChange={handleInputChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                    <CreatableSelect
                      isMulti
                      name="expenseCategory"
                      options={[
                        { value: "Travel", label: "Travel" },
                        { value: "Food", label: "Food" },
                        { value: "Material", label: "Material" },
                        { value: "Lodging", label: "Lodging" },
                        { value: "Other", label: "Other" }
                      ]}
                      value={
                        formData.expenseCategory
                          ? formData.expenseCategory.split(', ').map(cat => ({ label: cat, value: cat }))
                          : []
                      }
                      onChange={(newValue) => {
                        const categoryString = newValue ? newValue.map(option => option.value).join(', ') : '';
                        setFormData({ ...formData, expenseCategory: categoryString });
                      }}
                      className="text-sm"
                      styles={{
                        control: (base) => ({
                          ...base,
                          backgroundColor: '#f8fafc',
                          borderColor: '#e2e8f0',
                          borderRadius: '0.5rem',
                          padding: '0.1rem',
                        })
                      }}
                      placeholder="Select or type..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
                    <input type="number" name="amount" value={formData.amount} onChange={handleInputChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. 500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Project/Site</label>
                    <input type="text" name="projectSite" value={formData.projectSite} onChange={handleInputChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Site name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Payment Mode</label>
                    <select name="paymentMode" value={formData.paymentMode} onChange={handleInputChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">Select Mode</option>
                      <option value="Cash">Cash</option>
                      <option value="Online">Online</option>
                      <option value="Card">Card</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Bill/Invoice Number</label>
                    <input type="text" name="billNumber" value={formData.billNumber} onChange={handleInputChange} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Optional" />
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} required rows="3" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Expense details..."></textarea>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Upload Bill (Image/PDF)</label>
                  <input type="file" accept="image/*,.pdf" onChange={handleFileChange} required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                </div>

                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                  <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md transition-all">Submit Expense</button>
                </div>
              </form>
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

export default MyExpenses;
