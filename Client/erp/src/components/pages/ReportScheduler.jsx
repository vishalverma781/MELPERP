import React, { useState, useEffect } from "react";
import { FaEye, FaPlus, FaMinus, FaClock, FaEnvelope, FaProjectDiagram, FaCheckCircle, FaBuilding } from "react-icons/fa";
import Swal from "sweetalert2";
import axios from "axios";

const ReportScheduler = () => {
  const [reports, setReports] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState(null);
  const [addEmailReport, setAddEmailReport] = useState(null);
  const [removeEmailReport, setRemoveEmailReport] = useState(null);
  const [emailList, setEmailList] = useState([""]);
  const [permission, setPermission] = useState("Yes");
  
  const [filters, setFilters] = useState({ projectName: "" });
  const [summary, setSummary] = useState({ totalReports: 0, totalEmails: 0, activeSchedules: 0, totalPlazas: 0 });

  const reportsPerPage = 10;

  const handleAddField = () => setEmailList((prev) => [...prev, ""]);

  const handleEmailChange = (index, value) => {
    const updated = [...emailList];
    updated[index] = value;
    setEmailList(updated);
  };

  const handleRemoveField = (index) =>
    setEmailList((prev) => prev.filter((_, i) => i !== index));

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const projectsData = await res.json();

      const plazaRes = await fetch(`${import.meta.env.VITE_API_URL}/plazas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const plazasData = await plazaRes.json();

      const withEmails = await Promise.all(
        projectsData.map(async (project) => {
          const emailRes = await axios.get(
            `${import.meta.env.VITE_API_URL}/emails/${project._id}`
          );
          const projectPlazas = plazasData.filter(
            (plaza) => plaza.projectId?._id === project._id
          );
          return {
            ...project,
            emails: emailRes.data?.emails || [],
            permission: project.permission || "Yes",
            plazaNames: projectPlazas.map((p) => p.plazaName),
          };
        })
      );

      setReports(withEmails);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch reports");
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    if (reports.length > 0) {
      const tEmails = reports.reduce((sum, r) => sum + (r.emails?.length || 0), 0);
      const active = reports.filter(r => r.permission === "Yes").length;
      const tPlazas = new Set(reports.flatMap(r => r.plazaNames)).size;
      setSummary({
        totalReports: reports.length,
        totalEmails: tEmails,
        activeSchedules: active,
        totalPlazas: tPlazas,
      });
    }
  }, [reports]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredReports = reports.filter((report) => {
    return (filters.projectName === "" || report.projectName?.toLowerCase().includes(filters.projectName.toLowerCase()));
  });

  const totalPages = Math.ceil(filteredReports.length / reportsPerPage);
  const indexOfLast = currentPage * reportsPerPage;
  const indexOfFirst = indexOfLast - reportsPerPage;
  const currentReports = filteredReports.slice(indexOfFirst, indexOfLast);

  const handleNext = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  const handleSaveEmails = async () => {
    const newEmails = emailList.filter((e) => e.trim() !== "");
    if (newEmails.length === 0) {
      Swal.fire("Error", "Please add at least one valid email!", "error");
      return;
    }

    try {
      Swal.fire({
        title: "Saving Emails & Sending Report...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      await axios.post(`${import.meta.env.VITE_API_URL}/emails/save`, {
        projectId: addEmailReport._id,
        emails: newEmails,
      });

      await axios.post(`${import.meta.env.VITE_API_URL}/reports/send`, {
        emails: newEmails,
      });

      Swal.fire("Success", "Emails saved & report sent successfully!", "success");

      const updatedReports = reports.map((r) =>
        r._id === addEmailReport._id
          ? { ...r, emails: [...r.emails, ...newEmails] }
          : r
      );
      setReports(updatedReports);
      setAddEmailReport(null);
      setEmailList([""]);
    } catch (err) {
      console.error("❌ Error:", err);
      Swal.fire("Error", err.response?.data?.error || "Failed to save/send", "error");
    }
  };

  const handleRemoveEmail = async (email, report) => {
      try {
        await axios.post(`${import.meta.env.VITE_API_URL}/emails/remove`, {
          projectId: report._id,
          email,
        });

      const updated = reports.map((r) =>
        r._id === report._id
          ? { ...r, emails: r.emails.filter((e) => e !== email) }
          : r
      );

      setReports(updated);
      setRemoveEmailReport((prev) => ({
        ...prev,
        emails: prev.emails.filter((e) => e !== email),
      }));
    } catch (err) {
      Swal.fire("Error", "Failed to remove email", "error");
    }
  };

  const handlePermissionChange = (value) => {
    setPermission(value);
    const updated = reports.map((r) =>
      r._id === selectedReport._id ? { ...r, permission: value } : r
    );
    setReports(updated);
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
            <FaClock className="text-blue-600" /> Report Scheduler
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Manage automated report emails and schedules</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Configured Projects" count={summary.totalReports} icon={<FaProjectDiagram size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Active Schedules" count={summary.activeSchedules} icon={<FaCheckCircle size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Client Emails" count={summary.totalEmails} icon={<FaEnvelope size={24} />} colorClass="text-indigo-600" />
        <SummaryCard title="Linked Plazas" count={summary.totalPlazas} icon={<FaBuilding size={24} />} colorClass="text-amber-500" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-1 gap-4">
          <input 
            type="text" 
            name="projectName" 
            placeholder="Search Project Name" 
            value={filters.projectName} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-1/3" 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredReports.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No reports configured yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 hidden sm:table-cell text-left">S.No</th>
                  <th className="p-3 whitespace-nowrap text-left">Project Name</th>
                  <th className="p-3 hidden sm:table-cell whitespace-nowrap text-left">Plaza Names</th>
                  <th className="p-3 hidden sm:table-cell text-left">Client Emails</th>
                  <th className="p-3 hidden sm:table-cell text-left">Permission</th>
                  <th className="p-3 text-center">View</th>
                  <th className="p-3 text-center">Add Email</th>
                  <th className="p-3 text-center">Remove Email</th>
                </tr>
              </thead>

              <tbody>
                {currentReports.map((report, index) => (
                  <tr
                    key={report._id}
                    className="hover:bg-gray-50 transition-colors border-b border-slate-100 text-xs sm:text-sm"
                  >
                    <td className="p-3 hidden sm:table-cell font-medium">
                      {indexOfFirst + index + 1}
                    </td>
                    <td className="p-3 whitespace-nowrap font-semibold">{report.projectName}</td>
                    <td className="p-3 hidden sm:table-cell truncate max-w-[200px]">
                      {report.plazaNames?.length > 0 ? report.plazaNames.join(", ") : "—"}
                    </td>
                    <td className="p-3 hidden sm:table-cell text-blue-600 truncate max-w-[200px]">
                      {report.emails.length > 0 ? report.emails.join(", ") : "—"}
                    </td>
                    <td className="p-3 hidden sm:table-cell">
                      {report.permission === "Yes" ? (
                        <span className="text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-md">Yes</span>
                      ) : (
                        <span className="text-red-600 font-semibold bg-red-50 px-2 py-1 rounded-md">No</span>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          setSelectedReport(report);
                          setPermission(report.permission || "Yes");
                        }}
                        className="text-green-600 hover:text-green-800 transition"
                      >
                        <FaEye size={16} />
                      </button>
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => setAddEmailReport(report)}
                        className="text-blue-600 hover:text-blue-800 transition"
                      >
                        <FaPlus size={16} />
                      </button>
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => setRemoveEmailReport(report)}
                        className="text-red-600 hover:text-red-800 transition"
                      >
                        <FaMinus size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredReports.length > reportsPerPage && (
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

      {/* ===== VIEW MODAL ===== */}
      {selectedReport && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 text-sm">
            <h3 className="text-xl font-bold text-center mb-5 text-slate-800">
              Report Details
            </h3>

            <div className="space-y-4 text-slate-800 font-medium">
              <p><span className="font-semibold">Project:</span> {selectedReport.projectName || "—"}</p>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="font-semibold block mb-1">Plazas:</span>
                <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">{selectedReport.plazaNames?.join(", ") || "—"}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                <span className="font-semibold block mb-1">Emails:</span>
                <p className="text-slate-600 whitespace-pre-wrap leading-relaxed break-all">{selectedReport.emails?.join(", ") || "—"}</p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <span className="font-semibold">Permission to Send:</span>
                <select
                  value={permission}
                  onChange={(e) => handlePermissionChange(e.target.value)}
                  className="border border-slate-200 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setSelectedReport(null)}
                className="px-5 py-2 bg-red-500 text-white rounded-md font-semibold text-sm hover:bg-red-600 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Email Modal */}
      {addEmailReport && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-5 text-center text-slate-800">
              Add Client Emails
            </h3>

            <div className="space-y-3">
              {emailList.map((email, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => handleEmailChange(index, e.target.value)}
                    placeholder="Enter client email"
                    className="w-full border border-slate-200 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                  {emailList.length > 1 && (
                    <button
                      onClick={() => handleRemoveField(index)}
                      className="bg-red-50 text-red-500 border border-red-200 px-3 rounded-md hover:bg-red-500 hover:text-white transition"
                    >
                      <FaMinus size={12} />
                    </button>
                  )}
                </div>
              ))}

              <button
                onClick={handleAddField}
                className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm font-semibold mt-2"
              >
                <FaPlus size={12} /> Add Another
              </button>
            </div>

            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={handleSaveEmails}
                className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-semibold transition"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setAddEmailReport(null);
                  setEmailList([""]);
                }}
                className="px-5 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 text-sm font-semibold transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Email Modal */}
      {removeEmailReport && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-5 text-center text-slate-800">
              Remove Client Emails
            </h3>

            <div className="space-y-2 text-sm">
              {removeEmailReport.emails.length > 0 ? (
                removeEmailReport.emails.map((email, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center border border-slate-200 bg-slate-50 rounded-lg px-4 py-2"
                  >
                    <span className="text-slate-700 font-medium break-all mr-2">{email}</span>
                    <button
                      onClick={() => handleRemoveEmail(email, removeEmailReport)}
                      className="text-red-500 hover:text-red-700 p-2"
                    >
                      <FaMinus size={14} />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-center text-sm py-4">
                  No emails to remove.
                </p>
              )}
            </div>

            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setRemoveEmailReport(null)}
                className="px-5 py-2 bg-slate-800 text-white rounded-md hover:bg-slate-900 text-sm font-semibold transition"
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

export default ReportScheduler;
