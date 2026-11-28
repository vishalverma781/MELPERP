import React, { useState, useEffect } from "react";
import { FaEye, FaMoneyCheckAlt, FaRupeeSign, FaFileInvoiceDollar, FaCalendarAlt } from "react-icons/fa";
import axios from "axios";
import Swal from "sweetalert2";

const MyPayroll = () => {
  const [myRecords, setMyRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [user, setUser] = React.useState(null);

  const [filters, setFilters] = useState({ month: "" });
  const [summary, setSummary] = useState({ totalMonths: 0, totalSalary: 0, totalExpense: 0 });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const username = payload.username || payload.fullName;
      setUser({ username });
    } catch (err) {
      console.error("Failed to parse token:", err);
    }
  }, []);

  useEffect(() => {
    const fetchPayrolls = async () => {
      if (!user || !user.username) return;
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/payrolls`);
        const filtered = res.data.filter((rec) => rec.username === user.username);
        setMyRecords(filtered);
      } catch (err) {
        console.error(err);
        Swal.fire("Error", "Failed to fetch payrolls", "error");
      }
    };
    fetchPayrolls();
  }, [user]);

  useEffect(() => {
    if (myRecords.length > 0) {
      const tSalary = myRecords.reduce((sum, rec) => sum + (Number(rec.salary) || 0), 0);
      const tExpense = myRecords.reduce((sum, rec) => sum + (Number(rec.expense) || 0), 0);
      setSummary({
        totalMonths: myRecords.length,
        totalSalary: tSalary,
        totalExpense: tExpense,
      });
    }
  }, [myRecords]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredRecords = myRecords.filter((rec) => {
    return (filters.month === "" || rec.month?.toLowerCase().includes(filters.month.toLowerCase()));
  });

  if (!user) {
    return (
      <div className="text-center mt-20 text-xl font-semibold text-red-500">
        Please login to view your payroll.
      </div>
    );
  }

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
            <FaMoneyCheckAlt className="text-emerald-500" /> My Payroll
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">View your salary and expense history</p>
        </div>
      </div>

      {/* Summary Cards */}
      {myRecords.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
          <SummaryCard title="Total Months" count={summary.totalMonths} icon={<FaCalendarAlt size={24} />} colorClass="text-blue-600" />
          <SummaryCard title="Total Salary Earned" count={`₹ ${summary.totalSalary.toLocaleString()}`} icon={<FaRupeeSign size={24} />} colorClass="text-emerald-600" />
          <SummaryCard title="Total Expenses" count={`₹ ${summary.totalExpense.toLocaleString()}`} icon={<FaFileInvoiceDollar size={24} />} colorClass="text-amber-500" />
        </div>
      )}

      {/* Filters */}
      {myRecords.length > 0 && (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input 
              type="text" 
              name="month" 
              placeholder="Search by Month" 
              value={filters.month} 
              onChange={handleFilterChange} 
              className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
            />
          </div>
        </div>
      )}

      {myRecords.length === 0 ? (
        <div className="text-center mt-20 text-xl font-medium text-slate-500">
          No payroll records found for {user.username}.
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 whitespace-nowrap text-left">Full Name</th>
                  <th className="p-3 hidden sm:table-cell text-left">Department</th>
                  <th className="p-3 text-left">Month</th>
                  <th className="p-3 text-left">Salary</th>
                  <th className="p-3 text-left">Expense</th>
                  <th className="p-3 text-center">View</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((rec) => (
                  <tr
                    key={rec._id}
                    className="hover:bg-gray-50 transition-colors border-b border-gray-200 text-xs sm:text-sm"
                  >
                    <td className="p-3 whitespace-nowrap font-semibold">{rec.fullName}</td>
                    <td className="p-3 whitespace-nowrap hidden sm:table-cell">{rec.department || "-"}</td>
                    <td className="p-3 font-medium text-indigo-600">{rec.month || "-"}</td>
                    <td className="p-3 whitespace-nowrap font-semibold text-emerald-600">₹ {rec.salary}</td>
                    <td className="p-3 whitespace-nowrap text-amber-600 font-semibold">₹ {rec.expense}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedRecord(rec)}
                        className="text-green-600 hover:text-green-800 transition"
                      >
                        <FaEye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===== Modal ===== */}
      {selectedRecord && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md sm:max-w-xl p-6 text-sm">
            <h3 className="text-xl font-bold mb-5 text-center text-slate-800">
              Payroll Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-800 font-medium">
              <p><span className="font-semibold">Full Name:</span> {selectedRecord.fullName}</p>
              <p><span className="font-semibold">Username:</span> {selectedRecord.username || "N/A"}</p>
              <p><span className="font-semibold">Phone:</span> {selectedRecord.phone || "N/A"}</p>
              <p><span className="font-semibold">Department:</span> {selectedRecord.department || "N/A"}</p>
              
              <div className="sm:col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-100 grid grid-cols-2 gap-2 mt-2">
                <p><span className="font-semibold block mb-1">Bank:</span> {selectedRecord.bankName || "N/A"}</p>
                <p><span className="font-semibold block mb-1">Account:</span> {selectedRecord.accountNumber || "N/A"}</p>
                <p><span className="font-semibold block mb-1">IFSC:</span> {selectedRecord.ifsc || "N/A"}</p>
              </div>

              <div className="sm:col-span-2 bg-slate-50 p-3 rounded-lg border border-slate-100 grid grid-cols-2 gap-2 mt-2">
                <p><span className="font-semibold">Month:</span> {selectedRecord.month || "N/A"}</p>
                <p><span className="font-semibold">Date:</span> {selectedRecord.date || "N/A"}</p>
                <p><span className="font-semibold">Leaves:</span> {selectedRecord.leaves || "0"}</p>
              </div>

              <div className="sm:col-span-2 grid grid-cols-2 gap-4 mt-2">
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg border border-emerald-100">
                  <span className="font-semibold block text-emerald-800 mb-1">Salary</span>
                  <span className="text-xl font-bold">₹ {selectedRecord.salary}</span>
                </div>
                <div className="bg-amber-50 text-amber-700 p-3 rounded-lg border border-amber-100">
                  <span className="font-semibold block text-amber-800 mb-1">Expense</span>
                  <span className="text-xl font-bold">₹ {selectedRecord.expense}</span>
                </div>
              </div>

            </div>

            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-900 transition font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPayroll;
