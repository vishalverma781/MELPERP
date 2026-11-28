import React, { useState, useEffect } from "react";
import {
    FaEye,
    FaFilePdf,
    FaExclamationTriangle,
    FaCheckCircle,
    FaSpinner,
    FaBuilding,
} from "react-icons/fa";
import Swal from "sweetalert2";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from "../../assets/logo.png"; // ✅ logo path

const ManageIssues = () => {
    const [issues, setIssues] = useState([]);
    const [selectedIssue, setSelectedIssue] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const issuesPerPage = 10;

    const [filters, setFilters] = useState({
        issueId: "",
        plazaName: "",
        status: "",
    });
    const [summary, setSummary] = useState({
        total: 0,
        resolved: 0,
        pending: 0,
        plazas: 0,
    });

    const fetchIssues = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/issues`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                },
            );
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

    useEffect(() => {
        if (issues.length > 0) {
            setSummary({
                total: issues.length,
                resolved: issues.filter(
                    (i) =>
                        i.status?.toLowerCase() === "resolved" ||
                        i.status?.toLowerCase() === "rectified",
                ).length,
                pending: issues.filter(
                    (i) =>
                        i.status?.toLowerCase() !== "resolved" &&
                        i.status?.toLowerCase() !== "rectified",
                ).length,
                plazas: new Set(issues.map((i) => i.plazaName).filter(Boolean))
                    .size,
            });
        }
    }, [issues]);

    const handleExportPDF = async () => {
        if (issues.length === 0) {
            Swal.fire("No Data", "No issues to export!", "info");
            return;
        }

        const doc = new jsPDF();

        try {
            const img = new Image();
            img.src = logo;
            await new Promise((resolve, reject) => {
                img.onload = () => {
                    doc.addImage(img, "PNG", 14, 10, 25, 25);
                    resolve();
                };
                img.onerror = reject;
            });
        } catch {
            console.warn("⚠️ Logo not found. Skipping...");
        }

        doc.setFontSize(16);
        doc.text("MahakalInfra Esolution Private Limited", 45, 20);
        doc.setFontSize(13);
        doc.text("Issues Report", 45, 28);
        doc.line(14, 35, 195, 35);

        const tableColumn = [
            "Sr No",
            "Issue ID",
            "Plaza Name",
            "Issue Type",
            "Status",
            "Reported By",
            "Office",
        ];
        const tableRows = [];

        issues.forEach((issue, index) => {
            tableRows.push([
                index + 1,
                issue.issueId || "N/A",
                issue.plazaName || "N/A",
                issue.issueType,
                issue.status,
                issue.reporterFullName || issue.reporterUsername,
                issue.reporterOffice || "Not Assigned",
            ]);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 40,
            styles: { fontSize: 10 },
            headStyles: { fillColor: [60, 60, 60] },
        });

        const date = new Date().toLocaleDateString("en-GB");
        doc.setFontSize(10);
        doc.text(
            `Generated on: ${date}`,
            14,
            doc.internal.pageSize.height - 10,
        );

        doc.save("Issues_Report.pdf");
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
        setCurrentPage(1);
    };

    const filteredIssues = issues.filter((issue) => {
        return (
            (filters.issueId === "" ||
                String(issue.issueId)
                    ?.toLowerCase()
                    .includes(filters.issueId.toLowerCase())) &&
            (filters.plazaName === "" ||
                issue.plazaName
                    ?.toLowerCase()
                    .includes(filters.plazaName.toLowerCase())) &&
            (filters.status === "" ||
                issue.status
                    ?.toLowerCase()
                    .includes(filters.status.toLowerCase()))
        );
    });

    const totalPages = Math.ceil(filteredIssues.length / issuesPerPage);
    const indexOfLast = currentPage * issuesPerPage;
    const indexOfFirst = indexOfLast - issuesPerPage;
    const currentIssues = filteredIssues.slice(indexOfFirst, indexOfLast);

    const SummaryCard = ({ title, count, icon, colorClass }) => (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
            <div>
                <p className="text-slate-500 text-sm font-medium">{title}</p>
                <h3 className={`text-2xl font-bold mt-1 ${colorClass}`}>
                    {count}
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
                        <FaExclamationTriangle className="text-red-500" />{" "}
                        Manage Issues
                    </h1>
                </div>
                <div className="z-10 mt-4 sm:mt-0 flex gap-4 items-center">
                    <p className="text-slate-500 text-sm font-medium hidden sm:block mr-4">
                        Review and resolve reported issues
                    </p>
                    <button
                        onClick={handleExportPDF}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl text-sm font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                    >
                        <FaFilePdf size={16} /> Export PDF
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <SummaryCard
                    title="Total Issues"
                    count={summary.total}
                    icon={<FaExclamationTriangle size={24} />}
                    colorClass="text-blue-600"
                />
                <SummaryCard
                    title="Resolved Issues"
                    count={summary.resolved}
                    icon={<FaCheckCircle size={24} />}
                    colorClass="text-emerald-600"
                />
                <SummaryCard
                    title="Pending Issues"
                    count={summary.pending}
                    icon={<FaSpinner size={24} />}
                    colorClass="text-amber-500"
                />
                <SummaryCard
                    title="Affected Plazas"
                    count={summary.plazas}
                    icon={<FaBuilding size={24} />}
                    colorClass="text-indigo-600"
                />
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
                        placeholder="Search Plaza"
                        value={filters.plazaName}
                        onChange={handleFilterChange}
                        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="text"
                        name="status"
                        placeholder="Search Status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {filteredIssues.length === 0 ? (
                    <p className="p-8 text-center text-slate-500 text-sm">
                        No issues found!
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
                            <thead>
                                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                                    <th className="p-3 text-left">Issue ID</th>
                                    <th className="p-3 text-left">Plaza</th>
                                    <th className="p-3 text-left hidden sm:table-cell">
                                        Type
                                    </th>
                                    <th className="p-3 text-left hidden sm:table-cell">
                                        Description
                                    </th>
                                    <th className="p-3 text-left hidden sm:table-cell">
                                        Status
                                    </th>
                                    <th className="p-3 text-left hidden sm:table-cell">
                                        Reported By
                                    </th>
                                    <th className="p-3 text-left hidden sm:table-cell">
                                        Office
                                    </th>
                                    <th className="p-3 text-center">View</th>
                                </tr>
                            </thead>

                            <tbody>
                                {currentIssues.map((issue, index) => (
                                    <tr
                                        key={issue._id}
                                        className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm"
                                    >
                                        <td className="p-3 font-medium whitespace-nowrap">
                                            {issue.issueId || "N/A"}
                                        </td>
                                        <td className="p-3 whitespace-nowrap font-semibold">
                                            {issue.plazaName || "N/A"}
                                        </td>
                                        <td className="p-3 hidden sm:table-cell whitespace-nowrap">
                                            {issue.issueType}
                                        </td>
                                        <td className="p-3 hidden sm:table-cell truncate max-w-[180px]">
                                            {issue.description}
                                        </td>
                                        <td
                                            className={`p-3 hidden sm:table-cell font-medium ${
                                                issue.status
                                                    ?.toLowerCase()
                                                    .includes("resolved") ||
                                                issue.status
                                                    ?.toLowerCase()
                                                    .includes("rectified")
                                                    ? "text-green-600"
                                                    : "text-amber-500"
                                            }`}
                                        >
                                            {issue.status}
                                        </td>
                                        <td className="p-3 hidden sm:table-cell whitespace-nowrap">
                                            {issue.reporterFullName ||
                                                issue.reporterUsername}
                                        </td>
                                        <td className="p-3 hidden sm:table-cell whitespace-nowrap">
                                            {issue.reporterOffice || "N/A"}
                                        </td>
                                        <td className="p-3 text-center">
                                            <button
                                                onClick={() =>
                                                    setSelectedIssue(issue)
                                                }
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
                {filteredIssues.length > issuesPerPage && (
                    <div className="flex justify-center items-center p-4 gap-3 border-t border-slate-100 bg-white">
                        <button
                            onClick={() =>
                                setCurrentPage((p) => Math.max(p - 1, 1))
                            }
                            disabled={currentPage === 1}
                            className={`px-3 py-1 rounded text-xs text-white ${
                                currentPage === 1
                                    ? "bg-slate-400"
                                    : "bg-blue-600 hover:bg-blue-700"
                            }`}
                        >
                            Previous
                        </button>

                        <span className="text-xs text-slate-700 font-medium">
                            Page {currentPage} of {totalPages}
                        </span>

                        <button
                            onClick={() =>
                                setCurrentPage((p) =>
                                    Math.min(p + 1, totalPages),
                                )
                            }
                            disabled={currentPage === totalPages}
                            className={`px-3 py-1 rounded text-xs text-white ${
                                currentPage === totalPages
                                    ? "bg-slate-400"
                                    : "bg-blue-600 hover:bg-blue-700"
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
                    index={issues.findIndex((i) => i._id === selectedIssue._id)}
                    onClose={() => setSelectedIssue(null)}
                />
            )}
        </div>
    );
};

const IssueModal = ({ issue, index, onClose }) => {
    const formatDateTime = (date) => {
        if (!date) return "Not Yet Rectified";
        const d = new Date(date);
        return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()} ${d.getHours()}:${d.getMinutes()}`;
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 text-sm">
                <h3 className="text-xl font-bold text-center mb-5 text-slate-800">
                    Issue Details
                </h3>

                <div className="space-y-3 text-slate-800 font-medium">
                    <p>
                        <span className="font-semibold">Issue ID:</span>{" "}
                        {issue.issueId || 101 + index}
                    </p>
                    <p>
                        <span className="font-semibold">Plaza:</span>{" "}
                        {issue.plazaName || "N/A"}
                    </p>
                    <p>
                        <span className="font-semibold">Type:</span>{" "}
                        {issue.issueType}
                    </p>
                    <div className="sm:col-span-2">
                        <span className="font-semibold block mb-1">
                            Description:
                        </span>
                        <p className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-700 whitespace-pre-wrap">
                            {issue.description}
                        </p>
                    </div>
                    <p>
                        <span className="font-semibold">Status:</span>{" "}
                        {issue.status}
                    </p>
                    <p>
                        <span className="font-semibold">Remarks:</span>{" "}
                        {issue.remarks || "No remarks"}
                    </p>
                    <p>
                        <span className="font-semibold">Rectified:</span>{" "}
                        {formatDateTime(issue.rectifiedDate)}
                    </p>
                    <p>
                        <span className="font-semibold">Reported By:</span>{" "}
                        {issue.reporterFullName || issue.reporterUsername}
                    </p>
                    <p>
                        <span className="font-semibold">Office:</span>{" "}
                        {issue.reporterOffice || "N/A"}
                    </p>
                </div>

                <div className="mt-6 flex justify-center">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-600 font-semibold transition"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
export default ManageIssues;
