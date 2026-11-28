import React, { useState, useEffect } from "react";
import { FaEye, FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaHourglassHalf } from "react-icons/fa";
import axios from "axios";

const formatDate = (date) => {
  if (!date) return "";
  const options = { day: "2-digit", month: "short", year: "numeric" };
  return new Date(date).toLocaleDateString("en-GB", options);
};

const statusColor = {
  Approved: "text-green-600",
  Rejected: "text-red-600",
  Pending: "text-amber-500",
};

const AdminLeave = () => {
  const [leaves, setLeaves] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [editableLeave, setEditableLeave] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState("");
  const [adminComment, setAdminComment] = useState("");
  const leavesPerPage = 10;

  const [filters, setFilters] = useState({ fullName: "", status: "" });
  const [summary, setSummary] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/leaves/all`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const sortedLeaves = res.data.sort(
          (a, b) => new Date(b.startDate) - new Date(a.startDate)
        );

        setLeaves(sortedLeaves);
        setCurrentPage(1);
      } catch (err) {
        console.error("Error fetching leaves:", err);
        setLeaves([]);
      }
    };

    fetchLeaves();
  }, []);

  useEffect(() => {
    if (leaves.length > 0) {
      setSummary({
        total: leaves.length,
        pending: leaves.filter(l => l.status === "Pending").length,
        approved: leaves.filter(l => l.status === "Approved").length,
        rejected: leaves.filter(l => l.status === "Rejected").length,
      });
    }
  }, [leaves]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredLeaves = leaves.filter((leave) => {
    return (
      (filters.fullName === "" || (leave.fullName || leave.username)?.toLowerCase().includes(filters.fullName.toLowerCase())) &&
      (filters.status === "" || leave.status?.toLowerCase().includes(filters.status.toLowerCase()))
    );
  });

  const totalPages = Math.ceil(filteredLeaves.length / leavesPerPage);
  const indexOfLast = currentPage * leavesPerPage;
  const indexOfFirst = indexOfLast - leavesPerPage;
  const currentLeaves = filteredLeaves.slice(indexOfFirst, indexOfLast);

  const handleNext = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  const handleStatusChange = async () => {
    if (!statusUpdate || !editableLeave) return;
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${import.meta.env.VITE_API_URL}/leaves/update/${editableLeave._id}`,
        { status: statusUpdate, adminComment: adminComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLeaves((prev) =>
        prev.map((leave) =>
          leave._id === editableLeave._id
            ? { ...leave, status: statusUpdate, adminComment: adminComment }
            : leave
        )
      );

      alert("✅ Status updated successfully!");
      setEditableLeave(null);
    } catch (err) {
      console.error("Error updating status:", err);
      alert("❌ Failed to update status");
    }
  };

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
            <FaCalendarAlt className="text-blue-600" /> All Leave Applications
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Review and manage employee leave requests</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Leaves" count={summary.total} icon={<FaCalendarAlt size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Pending" count={summary.pending} icon={<FaHourglassHalf size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="Approved" count={summary.approved} icon={<FaCheckCircle size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Rejected" count={summary.rejected} icon={<FaTimesCircle size={24} />} colorClass="text-red-500" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input 
            type="text" 
            name="fullName" 
            placeholder="Search Full Name" 
            value={filters.fullName} 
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
        {filteredLeaves.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No leave records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 whitespace-nowrap text-left">Full Name</th>
                  <th className="p-3 hidden sm:table-cell text-left">From</th>
                  <th className="p-3 hidden sm:table-cell text-left">To</th>
                  <th className="p-3 text-left">Days</th>
                  <th className="p-3 hidden sm:table-cell text-left">Reason</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-center">View</th>
                </tr>
              </thead>

              <tbody>
                {currentLeaves.map((leave) => (
                  <tr
                    key={leave._id}
                    className="hover:bg-gray-50 transition-colors border-b border-gray-200 text-xs sm:text-sm"
                  >
                    <td className="p-3 whitespace-nowrap font-semibold">
                      {leave.fullName || leave.username}
                    </td>
                    <td className="p-3 hidden sm:table-cell whitespace-nowrap">
                      {formatDate(leave.startDate)}
                    </td>
                    <td className="p-3 hidden sm:table-cell whitespace-nowrap">
                      {formatDate(leave.endDate)}
                    </td>
                    <td className="p-3 font-medium">{leave.numberOfDays}</td>
                    <td className="p-3 hidden sm:table-cell max-w-[200px] truncate">
                      {leave.reason}
                    </td>
                    <td className={`p-3 font-semibold ${statusColor[leave.status] || "text-slate-600"}`}>
                      {leave.status}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          setEditableLeave(leave);
                          setStatusUpdate(leave.status);
                          setAdminComment(leave.adminComment || "");
                        }}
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

      {/* ===== Modal ===== */}
      {editableLeave && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 text-sm">
            <h3 className="text-xl font-bold mb-5 text-center text-slate-800">
              Leave Application
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-800 font-medium">
              <p><span className="font-semibold">Full Name:</span> {editableLeave.fullName || editableLeave.username}</p>
              
              <div>
                <span className="font-semibold block mb-1">Status:</span>
                <select
                  value={statusUpdate}
                  onChange={(e) => setStatusUpdate(e.target.value)}
                  className="w-full border border-slate-200 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <p><span className="font-semibold">Date From:</span> {formatDate(editableLeave.startDate)}</p>
              <p><span className="font-semibold">Date To:</span> {formatDate(editableLeave.endDate)}</p>
              <p><span className="font-semibold">No. of Days:</span> {editableLeave.numberOfDays}</p>

              <div className="sm:col-span-2">
                <span className="font-semibold block mb-1">Description:</span>
                <p className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-700 whitespace-pre-wrap">
                  {editableLeave.reason}
                </p>
              </div>

              <div className="sm:col-span-2 mt-2">
                <span className="font-semibold block mb-1">Admin Comment:</span>
                <textarea
                  value={adminComment}
                  onChange={(e) => setAdminComment(e.target.value)}
                  placeholder="Enter comment/reason..."
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 mt-1 h-20 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {editableLeave.attachment && (
                <div className="sm:col-span-2 mt-2">
                  <span className="font-semibold block mb-1">Attachment:</span>
                  <a 
                    href={`${import.meta.env.VITE_API_URL.replace('/api', '')}/uploads/${editableLeave.attachment}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-800 font-medium underline flex items-center gap-1 w-fit"
                  >
                    <FaEye /> View Document
                  </a>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={handleStatusChange}
                className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition"
              >
                Update Status
              </button>
              <button
                onClick={() => setEditableLeave(null)}
                className="px-5 py-2 bg-red-500 text-white font-semibold rounded-md hover:bg-red-600 transition"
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

export default AdminLeave;