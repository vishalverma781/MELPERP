import React, { useState, useEffect } from "react";
import { FaEye, FaEdit, FaTrash, FaMoneyCheckAlt, FaRupeeSign, FaFileInvoiceDollar, FaBuilding } from "react-icons/fa";
import axios from "axios";
import Swal from "sweetalert2";

const AllPayroll = () => {
  const [allRecords, setAllRecords] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editRecord, setEditRecord] = useState(null);
  const recordsPerPage = 10;

  const [filters, setFilters] = useState({ fullName: "", department: "", month: "" });
  const [summary, setSummary] = useState({ total: 0, totalSalary: 0, totalExpense: 0, departments: 0 });

  useEffect(() => {
    const fetchPayrolls = async () => {
      try {
         const res = await axios.get(`${import.meta.env.VITE_API_URL}/payrolls`);
        setAllRecords(res.data);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch payrolls", "error");
      }
    };
    fetchPayrolls();
  }, []);

  useEffect(() => {
    if (allRecords.length > 0) {
      const totalSalary = allRecords.reduce((sum, rec) => sum + (Number(rec.salary) || 0), 0);
      const totalExpense = allRecords.reduce((sum, rec) => sum + (Number(rec.expense) || 0), 0);
      const uniqueDepartments = new Set(allRecords.map((r) => r.department).filter(Boolean)).size;

      setSummary({ 
        total: allRecords.length, 
        totalSalary: totalSalary, 
        totalExpense: totalExpense, 
        departments: uniqueDepartments 
      });
    }
  }, [allRecords]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredRecords = allRecords.filter((rec) => {
    return (
      (filters.fullName === "" || rec.fullName?.toLowerCase().includes(filters.fullName.toLowerCase())) &&
      (filters.department === "" || rec.department?.toLowerCase().includes(filters.department.toLowerCase())) &&
      (filters.month === "" || rec.month?.toLowerCase().includes(filters.month.toLowerCase()))
    );
  });

  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage);
  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentRecords = filteredRecords.slice(indexOfFirst, indexOfLast);

  const handleNext = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  const handleSaveEdit = async () => {
    try {
      const res = await axios.put(
         `${import.meta.env.VITE_API_URL}/payrolls/${editRecord._id}`,
        editRecord
      );
      setAllRecords((prev) =>
        prev.map((r) => (r._id === editRecord._id ? res.data : r))
      );
      setEditRecord(null);
      Swal.fire("Success", "Payroll updated successfully", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to update payroll", "error");
    }
  };

  const handleDelete = async (_id) => {
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
       await axios.delete(`${import.meta.env.VITE_API_URL}/payrolls/${_id}`);
      setAllRecords((prev) => prev.filter((r) => r._id !== _id));
      Swal.fire("Deleted", "Payroll record deleted", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to delete payroll", "error");
    }
  };

  const SummaryCard = ({ title, count, icon, colorClass }) => (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium">{title}</p>
        <h3 className={`text-2xl font-bold mt-1 ${colorClass}`}>
          {title.includes("Salary") || title.includes("Expense") ? `₹ ${count.toLocaleString()}` : count}
        </h3>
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
            <FaMoneyCheckAlt className="text-blue-600" /> All Payrolls
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Manage and review employee payrolls</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Payrolls" count={summary.total} icon={<FaMoneyCheckAlt size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Total Salary" count={summary.totalSalary} icon={<FaRupeeSign size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Total Expense" count={summary.totalExpense} icon={<FaFileInvoiceDollar size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="Departments" count={summary.departments} icon={<FaBuilding size={24} />} colorClass="text-indigo-600" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input 
            type="text" 
            name="fullName" 
            placeholder="Search Full Name" 
            value={filters.fullName} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <input 
            type="text" 
            name="department" 
            placeholder="Search Department" 
            value={filters.department} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <input 
            type="text" 
            name="month" 
            placeholder="Search Month (e.g. 2026-08)" 
            value={filters.month} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredRecords.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No payroll records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 text-left whitespace-nowrap">Full Name</th>
                  <th className="p-3 text-left hidden md:table-cell">Username</th>
                  <th className="p-3 text-left hidden lg:table-cell">Phone</th>
                  <th className="p-3 text-left hidden md:table-cell">Department</th>
                  <th className="p-3 text-left hidden sm:table-cell">Month</th>
                  <th className="p-3 text-left">Salary</th>
                  <th className="p-3 text-left hidden sm:table-cell">Expense</th>
                  <th className="p-3 text-center">View</th>
                  <th className="p-3 text-center">Edit</th>
                  <th className="p-3 text-center">Del</th>
                </tr>
              </thead>

              <tbody>
                {currentRecords.map((rec) => (
                  <tr key={rec._id} className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm">
                    <td className="p-3 font-semibold whitespace-nowrap">{rec.fullName}</td>
                    <td className="p-3 hidden md:table-cell">{rec.username || "-"}</td>
                    <td className="p-3 hidden lg:table-cell whitespace-nowrap">{rec.phone || "-"}</td>
                    <td className="p-3 hidden md:table-cell">{rec.department || "-"}</td>
                    <td className="p-3 hidden sm:table-cell">{rec.month || "-"}</td>
                    <td className="p-3 font-medium text-emerald-600 whitespace-nowrap">₹ {rec.salary}</td>
                    <td className="p-3 hidden sm:table-cell text-amber-500 whitespace-nowrap">₹ {rec.expense}</td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedRecord(rec)}
                        className="text-green-600 hover:text-green-800 transition"
                      >
                        <FaEye size={16} />
                      </button>
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => setEditRecord(rec)}
                        className="text-blue-600 hover:text-blue-800 transition"
                      >
                        <FaEdit size={16} />
                      </button>
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleDelete(rec._id)}
                        className="text-red-600 hover:text-red-800 transition"
                      >
                        <FaTrash size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredRecords.length > recordsPerPage && (
          <div className="flex justify-center items-center p-4 gap-3 border-t border-slate-100 bg-white">
            <button
              onClick={handlePrev}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded text-xs text-white ${
                currentPage === 1 ? "bg-slate-400" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              Previous
            </button>

            <span className="text-xs text-slate-700 font-medium">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={handleNext}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded text-xs text-white ${
                currentPage === totalPages ? "bg-slate-400" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* View Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50 p-3">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-5 text-center text-slate-800">
              Payroll Details
            </h3>

            <div className="space-y-3 text-slate-800 text-sm font-medium">
              <p><span className="font-semibold">Full Name:</span> {selectedRecord.fullName}</p>
              <p><span className="font-semibold">Username:</span> {selectedRecord.username || "N/A"}</p>
              <p><span className="font-semibold">Phone:</span> {selectedRecord.phone || "N/A"}</p>
              <p><span className="font-semibold">Bank Name:</span> {selectedRecord.bankName || "N/A"}</p>
              <p><span className="font-semibold">Account Number:</span> {selectedRecord.accountNumber || "N/A"}</p>
              <p><span className="font-semibold">IFSC:</span> {selectedRecord.ifsc || "N/A"}</p>
              <p><span className="font-semibold">Department:</span> {selectedRecord.department || "N/A"}</p>
              <p><span className="font-semibold">Leaves:</span> {selectedRecord.leaves || "0"}</p>
              <p><span className="font-semibold">Salary:</span> ₹ {selectedRecord.salary}</p>
              <p><span className="font-semibold">Expense:</span> ₹ {selectedRecord.expense}</p>
              <p><span className="font-semibold">Month:</span> {selectedRecord.month || "N/A"}</p>
              <p><span className="font-semibold">Date:</span> {selectedRecord.date || "N/A"}</p>
            </div>

            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editRecord && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50 p-3">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-5 text-center text-slate-800">
              Edit Payroll
            </h3>

            <div className="space-y-4 text-sm font-medium text-slate-800">
              <div>
                <label className="block mb-1 font-semibold">Leaves</label>
                <input
                  type="number"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editRecord.leaves || 0}
                  onChange={(e) => setEditRecord({ ...editRecord, leaves: e.target.value })}
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Salary</label>
                <input
                  type="number"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editRecord.salary}
                  onChange={(e) => setEditRecord({ ...editRecord, salary: e.target.value })}
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Expense</label>
                <input
                  type="number"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editRecord.expense}
                  onChange={(e) => setEditRecord({ ...editRecord, expense: e.target.value })}
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Month</label>
                <input
                  type="month"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editRecord.month}
                  onChange={(e) => setEditRecord({ ...editRecord, month: e.target.value })}
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Date</label>
                <input
                  type="date"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={editRecord.date}
                  onChange={(e) => setEditRecord({ ...editRecord, date: e.target.value })}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-semibold transition"
              >
                Save
              </button>
              <button
                onClick={() => setEditRecord(null)}
                className="px-5 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm font-semibold transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AllPayroll;
