import React, { useState, useEffect } from "react";
import { FaEye, FaBug, FaCheckCircle, FaExclamationCircle, FaTimes, FaSpinner } from "react-icons/fa";
import Swal from "sweetalert2";
import axios from "axios";

const TrackIssues = () => {
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const issuesPerPage = 10;

  const [filters, setFilters] = useState({ issueId: "", plazaName: "", status: "Pending" });
  const [summary, setSummary] = useState({ total: 0, pending: 0, resolved: 0 });
  const [currentUser, setCurrentUser] = useState(null);

  // Decode JWT on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setCurrentUser({
          username: payload.username,
          fullName: payload.fullName,
          role: payload.role
        });
      } catch (err) {
        console.error("Failed to parse token:", err);
      }
    }
  }, []);

  // Fetch issues from backend
  const fetchIssues = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/issues`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIssues(res.data);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch issues",
      });
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredIssues = issues.filter((issue) => {
    // Role based filtering: Employee sees only their own
    if (currentUser?.role !== "Admin") {
      const isMine = issue.reporterUsername === currentUser?.username || issue.reporterFullName === currentUser?.fullName;
      if (!isMine) return false;
    }

    const matchId = filters.issueId === "" || issue.issueId?.toLowerCase().includes(filters.issueId.toLowerCase());
    const matchPlaza = filters.plazaName === "" || issue.plazaName?.toLowerCase().includes(filters.plazaName.toLowerCase());
    
    let matchStatus = true;
    if (filters.status === "Pending") {
      matchStatus = issue.status !== "Resolved";
    } else if (filters.status === "Resolved") {
      matchStatus = issue.status === "Resolved";
    }

    return matchId && matchPlaza && matchStatus;
  });

  // Calculate summary based on filtered issues (role-specific)
  useEffect(() => {
    // Only calculate for the issues the user is allowed to see
    const myIssues = issues.filter(issue => {
      if (currentUser?.role !== "Admin") {
        return issue.reporterUsername === currentUser?.username || issue.reporterFullName === currentUser?.fullName;
      }
      return true;
    });

    setSummary({
      total: myIssues.length,
      pending: myIssues.filter(i => i.status !== "Resolved").length,
      resolved: myIssues.filter(i => i.status === "Resolved").length,
    });
  }, [issues, currentUser]);

  // ✅ Resolve or update issue handler
  const handleResolveIssue = async (id, remarksText, newStatus = "Resolved") => {
    if (!remarksText.trim()) return;

    try {
      const token = localStorage.getItem("token");
      const updatedDate = newStatus === "Resolved" ? new Date().toISOString() : null;

      const res = await axios.put(
        `${import.meta.env.VITE_API_URL}/issues/${id}/resolve`,
        {
          remarks: remarksText,
          status: newStatus,
          rectifiedDate: updatedDate,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update local state without refetching
      setIssues((prev) => prev.map((issue) => issue._id === id ? { ...issue, status: newStatus, remarks: remarksText, rectifiedDate: updatedDate } : issue));

      Swal.fire({
        icon: "success",
        title: "Success",
        text: `Issue updated successfully!`,
        timer: 2000,
        showConfirmButton: false,
      });

      setSelectedIssue(null);
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.response?.data?.msg || "Failed to update issue",
      });
    }
  };

  const totalPages = Math.ceil(filteredIssues.length / issuesPerPage);
  const indexOfLast = currentPage * issuesPerPage;
  const indexOfFirst = indexOfLast - issuesPerPage;
  const currentIssues = filteredIssues.slice(indexOfFirst, indexOfLast);

  const getStatusColor = (status) => {
    if (status === "Resolved") return "bg-emerald-100 text-emerald-700";
    if (status === "In Progress") return "bg-blue-100 text-blue-700";
    return "bg-amber-100 text-amber-700";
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
            <FaBug className="text-rose-500" /> Track Issues
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Monitor and resolve reported issues</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
        <SummaryCard title="Total Issues" count={summary.total} icon={<FaBug size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Active/Pending" count={summary.pending} icon={<FaExclamationCircle size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="Resolved" count={summary.resolved} icon={<FaCheckCircle size={24} />} colorClass="text-emerald-600" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input 
            type="text" 
            name="issueId" 
            placeholder="Search Issue ID" 
            value={filters.issueId} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <input 
            type="text" 
            name="plazaName" 
            placeholder="Search Plaza Name" 
            value={filters.plazaName} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Active/Pending</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredIssues.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No issues found matching your criteria.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 hidden sm:table-cell text-left">Sr</th>
                  <th className="p-3 hidden sm:table-cell text-left whitespace-nowrap">Issue ID</th>
                  <th className="p-3 text-left">Plaza</th>
                  <th className="p-3 hidden sm:table-cell text-left">Type</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 hidden sm:table-cell text-left">By</th>
                  <th className="p-3 text-center">View</th>
                </tr>
              </thead>

              <tbody>
                {currentIssues.map((issue, index) => (
                  <tr key={issue._id} className="hover:bg-gray-50 transition-colors border-b border-gray-200 text-xs sm:text-sm">
                    <td className="p-3 hidden sm:table-cell text-slate-500">
                      {indexOfFirst + index + 1}
                    </td>
                    <td className="p-3 hidden sm:table-cell font-mono text-slate-600 font-semibold whitespace-nowrap">
                      {issue.issueId}
                    </td>
                    <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">
                      {issue.plazaName || "N/A"}
                    </td>
                    <td className="p-3 hidden sm:table-cell whitespace-nowrap text-slate-700">
                      {issue.issueType}
                    </td>
                    <td className="p-3 text-slate-600 max-w-[200px] truncate">
                      {issue.description}
                    </td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${getStatusColor(issue.status)}`}>
                        {issue.status}
                      </span>
                    </td>
                    <td className="p-3 hidden sm:table-cell text-slate-700 whitespace-nowrap">
                      {issue.reporterFullName || issue.reporterUsername}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedIssue(issue)}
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
        {filteredIssues.length > issuesPerPage && (
          <div className="flex justify-center items-center p-4 gap-3 border-t border-slate-100 bg-white">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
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
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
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

      {selectedIssue && (
        <IssueModal
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onResolve={handleResolveIssue}
        />
      )}
    </div>
  );
};

// ✅ IssueModal
const IssueModal = ({ issue, onClose, onResolve }) => {
  const [remarks, setRemarks] = useState(issue.remarks || "");
  const [status, setStatus] = useState(issue.status || "Pending");

  const formatDateTime = (date) => {
    if (!date) return "Not Yet Rectified";
    const d = new Date(date);
    return d.toLocaleString();
  };

  const handleSubmit = () => {
    if (!remarks.trim()) {
      Swal.fire("Warning", "Please add remarks", "warning");
      return;
    }
    onResolve(issue._id, remarks, status);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-lg overflow-y-auto max-h-[90vh]">

        <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 tracking-tight">
            Update Issue
          </h3>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 rounded-full p-2 hover:bg-slate-100"
          >
            <FaTimes size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm text-slate-700 mb-6">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">Issue ID</span>
            <span className="font-mono font-bold text-slate-800">{issue.issueId}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">Plaza Name</span>
            <span className="font-bold text-slate-800">{issue.plazaName}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">Type</span>
            <span className="font-bold text-slate-800">{issue.issueType}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">Reported By</span>
            <span className="font-bold text-slate-800">{issue.reporterFullName || issue.reporterUsername}</span>
          </div>
          
          <div className="col-span-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="block text-xs font-semibold text-slate-500 uppercase mb-1">Description</span>
            <span className="text-slate-800 whitespace-pre-wrap leading-relaxed">{issue.description}</span>
          </div>
          
          {issue.status === "Resolved" && (
            <div className="col-span-2 bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-emerald-800">
              <span className="block text-xs font-bold uppercase mb-1">Rectified On</span>
              <span>{formatDateTime(issue.rectifiedDate)}</span>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="border border-slate-200 rounded-lg px-4 py-2.5 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">Remarks</label>
            <textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="border border-slate-200 rounded-lg px-4 py-3 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
              placeholder="Add your remarks here..."
              rows={3}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-md flex items-center gap-2"
          >
            <FaCheckCircle /> Update Issue
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrackIssues;
