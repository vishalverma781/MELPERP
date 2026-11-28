import React, { useState, useEffect } from "react";
import { FaEye, FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaHourglassHalf, FaTimes } from "react-icons/fa";
import axios from "axios";

const formatDate = (date) => {
  if (!date) return "";
  const options = { day: "2-digit", month: "short", year: "numeric" };
  return new Date(date).toLocaleDateString("en-GB", options);
};

const statusColor = {
  Approved: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-rose-100 text-rose-700",
  Pending: "bg-amber-100 text-amber-700",
};

const CallLeave = () => {
  const [leaves, setLeaves] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [editableLeave, setEditableLeave] = useState(null);
  const [currentUser, setCurrentUser] = useState({});
  const leavesPerPage = 10;

  const [filters, setFilters] = useState({ status: "" });
  const [summary, setSummary] = useState({ total: 0, approved: 0, pending: 0, rejected: 0 });

  // ✅ Get logged-in user info from token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setCurrentUser({
          id: payload.id,
          username: payload.username,
          fullName: payload.fullName,
          role: payload.role,
        });
      } catch (err) {
        console.error("Failed to parse token:", err);
      }
    }
  }, []);

  // ✅ Fetch leaves and sort by latest first
  useEffect(() => {
    const fetchLeaves = async () => {
      if (!currentUser.id) return;

      try {
        const token = localStorage.getItem("token");
        const url =
                 currentUser.role === "Admin"
            ? `${import.meta.env.VITE_API_URL}/leaves/all`
            : `${import.meta.env.VITE_API_URL}/leaves/user`;

        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const sortedLeaves = res.data.sort(
          (a, b) => new Date(b.startDate) - new Date(a.startDate)
        );

        setLeaves(sortedLeaves);
        setCurrentPage(1); // ✅ Ensure first page shows latest leaves
      } catch (err) {
        console.error("Error fetching leaves:", err);
        setLeaves([]);
      }
    };

    fetchLeaves();
  }, [currentUser]);

  useEffect(() => {
    if (leaves.length > 0) {
      setSummary({
        total: leaves.length,
        approved: leaves.filter(l => l.status === "Approved").length,
        pending: leaves.filter(l => l.status === "Pending").length,
        rejected: leaves.filter(l => l.status === "Rejected").length,
      });
    }
  }, [leaves]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredLeaves = leaves.filter((leave) => {
    return (filters.status === "" || leave.status?.toLowerCase().includes(filters.status.toLowerCase()));
  });

  const totalPages = Math.ceil(filteredLeaves.length / leavesPerPage);
  const indexOfLast = currentPage * leavesPerPage;
  const indexOfFirst = indexOfLast - leavesPerPage;
  const currentLeaves = filteredLeaves.slice(indexOfFirst, indexOfLast);

  const handleNext = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () =>
    currentPage > 1 && setCurrentPage(currentPage - 1);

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
            <FaCalendarAlt className="text-blue-600" /> My Leave Applications
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Track the status of your leave requests</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Applied" count={summary.total} icon={<FaCalendarAlt size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Pending" count={summary.pending} icon={<FaHourglassHalf size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="Approved" count={summary.approved} icon={<FaCheckCircle size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Rejected" count={summary.rejected} icon={<FaTimesCircle size={24} />} colorClass="text-rose-600" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        {filteredLeaves.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No leave records found matching your criteria.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 text-left whitespace-nowrap">Full Name</th>
                  <th className="p-3 hidden sm:table-cell text-left whitespace-nowrap">From</th>
                  <th className="p-3 hidden sm:table-cell text-left whitespace-nowrap">To</th>
                  <th className="p-3 hidden md:table-cell text-left">Days</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-center">View</th>
                </tr>
              </thead>

              <tbody>
                {currentLeaves.map((leave) => (
                  <tr key={leave._id} className="hover:bg-gray-50 transition-colors border-b border-gray-200 text-xs sm:text-sm">
                    <td className="p-3 whitespace-nowrap font-semibold">
                      {leave.fullName || leave.username}
                    </td>
                    <td className="p-3 hidden sm:table-cell whitespace-nowrap text-slate-700">
                      {formatDate(leave.startDate)}
                    </td>
                    <td className="p-3 hidden sm:table-cell whitespace-nowrap text-slate-700">
                      {formatDate(leave.endDate)}
                    </td>
                    <td className="p-3 hidden md:table-cell font-semibold">
                      {leave.numberOfDays}
                    </td>
                    <td className="p-3 text-slate-600 max-w-[200px] truncate">
                      {leave.reason}
                    </td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap inline-block ${statusColor[leave.status] || "bg-slate-100 text-slate-700"}`}>
                        {leave.status}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setEditableLeave(leave)}
                        className="text-blue-600 hover:text-blue-800 transition bg-blue-50 p-1.5 rounded-lg"
                      >
                        <FaEye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredLeaves.length > leavesPerPage && (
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
              Page {currentPage} of {totalPages || 1}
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

      {/* ===== VIEW MODAL ===== */}
      {editableLeave && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                Leave Application Details
              </h3>
              <button 
                onClick={() => setEditableLeave(null)}
                className="text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 rounded-full p-2 hover:bg-slate-100"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 sm:col-span-2 flex justify-between items-center">
                <div>
                  <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">Applicant</span>
                  <span className="font-bold text-slate-800 text-base">{editableLeave.fullName || editableLeave.username}</span>
                </div>
                <div>
                  <span className={`px-3 py-1.5 rounded-full text-xs font-bold inline-block ${statusColor[editableLeave.status] || "bg-slate-100 text-slate-700"}`}>
                    {editableLeave.status}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">From Date</span>
                <span className="font-bold text-slate-800">{formatDate(editableLeave.startDate)}</span>
              </div>
              
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">To Date</span>
                <span className="font-bold text-slate-800">{formatDate(editableLeave.endDate)}</span>
              </div>
              
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 sm:col-span-2">
                <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">Total Days</span>
                <span className="font-bold text-slate-800">{editableLeave.numberOfDays} Days</span>
              </div>

              <div className="sm:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100 mt-2">
                <span className="block text-xs font-semibold text-slate-500 uppercase mb-2">Description / Reason</span>
                <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {editableLeave.reason}
                </p>
              </div>

              {editableLeave.adminComment && (
                <div className="sm:col-span-2 mt-2 p-4 bg-blue-50 border border-blue-100 rounded-xl">
                  <span className="block text-xs font-bold text-blue-800 uppercase mb-2">Admin Comment</span>
                  <p className="text-blue-900 whitespace-pre-wrap leading-relaxed">
                    {editableLeave.adminComment}
                  </p>
                </div>
              )}

              {editableLeave.attachment && (
                <div className="sm:col-span-2 mt-4 flex justify-center">
                  <a 
                    href={`${import.meta.env.VITE_API_URL.replace('/api', '')}/uploads/${editableLeave.attachment}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 font-semibold transition"
                  >
                    <FaEye /> View Attached Document
                  </a>
                </div>
              )}
            </div>

            <div className="mt-8 flex justify-end pt-4 border-t border-slate-100">
              <button
                onClick={() => setEditableLeave(null)}
                className="px-6 py-2.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition font-medium shadow-md"
              >
                Close Details
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default CallLeave;