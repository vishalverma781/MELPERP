import React, { useState, useEffect } from "react";
import { FaEye, FaUserShield, FaUsers, FaUserTie, FaUserCog } from "react-icons/fa";

const AllRoles = () => {
  const [roles, setRoles] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null);
  const rolesPerPage = 10;
  const token = localStorage.getItem("token");

  const [filters, setFilters] = useState({ fullName: "", roleName: "" });
  const [summary, setSummary] = useState({ total: 0, adminRoles: 0, siteEngineers: 0, otherRoles: 0 });

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/roles`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setRoles(data);
      } catch (err) {
        console.error("Error fetching roles:", err);
      }
    };
    fetchRoles();
  }, [token]);

  useEffect(() => {
    if (roles.length > 0) {
      setSummary({
        total: roles.length,
        adminRoles: roles.filter((r) => r.role?.toLowerCase().includes("admin")).length,
        siteEngineers: roles.filter((r) => r.role === "Site Engineer").length,
        otherRoles: roles.filter((r) => !r.role?.toLowerCase().includes("admin") && r.role !== "Site Engineer").length,
      });
    }
  }, [roles]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredRoles = roles.filter((role) => {
    return (
      (filters.fullName === "" || role.employeeId?.fullName?.toLowerCase().includes(filters.fullName.toLowerCase())) &&
      (filters.roleName === "" || role.role?.toLowerCase().includes(filters.roleName.toLowerCase()))
    );
  });

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const totalPages = Math.ceil(filteredRoles.length / rolesPerPage);
  const indexOfLastRole = currentPage * rolesPerPage;
  const indexOfFirstRole = indexOfLastRole - rolesPerPage;
  const currentRoles = Array.isArray(filteredRoles) ? filteredRoles.slice(indexOfFirstRole, indexOfLastRole) : [];

  const handleNext = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () => currentPage > 1 && setCurrentPage(currentPage - 1);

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
            <FaUserShield className="text-blue-600" /> All Roles
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Manage and review employee roles</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Roles" count={summary.total} icon={<FaUsers size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Admin Roles" count={summary.adminRoles} icon={<FaUserShield size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Site Engineers" count={summary.siteEngineers} icon={<FaUserCog size={24} />} colorClass="text-indigo-600" />
        <SummaryCard title="Other Roles" count={summary.otherRoles} icon={<FaUserTie size={24} />} colorClass="text-amber-500" />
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
          <input 
            type="text" 
            name="roleName" 
            placeholder="Search Role Name" 
            value={filters.roleName} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredRoles.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No roles found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 whitespace-nowrap text-left">Full Name</th>
                  <th className="p-3 hidden sm:table-cell text-left">Username</th>
                  <th className="p-3 text-left">Role</th>
                  <th className="p-3 hidden sm:table-cell text-left">Assigned By</th>
                  <th className="p-3 hidden sm:table-cell text-left">From Date</th>
                  <th className="p-3 text-center">View</th>
                </tr>
              </thead>

              <tbody>
                {currentRoles.map((role, idx) => (
                  <tr
                    key={idx}
                    className="hover:bg-slate-50 transition-colors border-b border-slate-100 text-xs sm:text-sm"
                  >
                    <td className="p-3 whitespace-nowrap font-semibold">
                      {role.employeeId?.fullName || "N/A"}
                    </td>

                    <td className="p-3 hidden sm:table-cell">
                      {role.employeeId?.username || "N/A"}
                    </td>

                    <td className="p-3 whitespace-nowrap text-blue-600 font-medium">{role.role}</td>

                    <td className="p-3 hidden sm:table-cell">
                      {role.assignBy?.username || "Admin"}
                    </td>

                    <td className="p-3 hidden sm:table-cell">
                      {role.fromDate ? formatDate(role.fromDate) : "N/A"}
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedRole(role)}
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
        {filteredRoles.length > rolesPerPage && (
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

      {/* ===== View Modal ===== */}
      {selectedRole && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 text-sm">
            <h3 className="text-xl font-bold text-center mb-5 text-slate-800">
              Role Details
            </h3>

            <div className="space-y-3 text-slate-800 font-medium">
              <p><span className="font-semibold">Full Name:</span> {selectedRole.employeeId?.fullName || "N/A"}</p>
              <p><span className="font-semibold">Username:</span> {selectedRole.employeeId?.username || "N/A"}</p>
              <p><span className="font-semibold text-blue-600">Role:</span> {selectedRole.role}</p>

              {["Site Engineer", "Plaza Incharge"].includes(selectedRole.role) && (
                <>
                  <p><span className="font-semibold">Project:</span> {selectedRole.assignedProject?.projectName || "N/A"}</p>
                  <p><span className="font-semibold">Plaza:</span> {selectedRole.assignedPlaza?.plazaName || "N/A"}</p>
                </>
              )}

              {selectedRole.role === "Project Manager" && (
                <p><span className="font-semibold">Project:</span> {selectedRole.assignedProject?.projectName || "N/A"}</p>
              )}

              {["Software Developer", "Senior Software Developer"].includes(selectedRole.role) && (
                <p><span className="font-semibold">Office:</span> {
                  selectedRole.office === "head"
                    ? "Head Office"
                    : selectedRole.office === "branch"
                    ? "Branch Office"
                    : "N/A"
                }</p>
              )}

              <p><span className="font-semibold">Assigned By:</span> {selectedRole.assignBy?.username || "Admin"}</p>
              <p><span className="font-semibold">From Date:</span> {selectedRole.fromDate ? formatDate(selectedRole.fromDate) : "N/A"}</p>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setSelectedRole(null)}
                className="px-5 py-2 bg-red-500 text-white rounded-md text-sm hover:bg-red-600 font-semibold transition"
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

export default AllRoles;
