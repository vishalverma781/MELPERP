import React, { useState, useEffect } from "react";
import { FaEye, FaUsers, FaUserCog, FaProjectDiagram, FaBuilding } from "react-icons/fa";

const AllEngineers = () => {
  const [engineers, setEngineers] = useState([]);
  const [selectedEngineer, setSelectedEngineer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const engineersPerPage = 10;

  const [filters, setFilters] = useState({ fullName: "", department: "", role: "" });
  const [summary, setSummary] = useState({ total: 0, departments: 0, projects: 0, plazas: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const empRes = await fetch(`${import.meta.env.VITE_API_URL}/allemployees`);
        const employees = await empRes.json();

        const roleRes = await fetch(`${import.meta.env.VITE_API_URL}/allroles`);
        const roles = await roleRes.json();

        const merged = employees.map(emp => {
          const role = roles.find(r => r.employeeId?._id === emp._id) || {};
          return {
            ...emp,
            assignRole: role.role || "Not Assigned",
            project: role.assignedProject?.projectName || "Not Assigned",
            plaza: role.assignedPlaza?.plazaName || "Not Assigned",
            office: role.office || "Not Assigned",
            assignedBy: role.assignBy?.username || "Not Assigned",
            fromDate: role.fromDate || null,
          };
        });

        setEngineers(merged);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (engineers.length > 0) {
      setSummary({
        total: engineers.length,
        departments: new Set(engineers.map(e => e.department).filter(Boolean)).size,
        projects: new Set(engineers.map(e => e.project).filter(p => p && p !== "Not Assigned")).size,
        plazas: new Set(engineers.map(e => e.plaza).filter(p => p && p !== "Not Assigned")).size,
      });
    }
  }, [engineers]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredEngineers = engineers.filter((eng) => {
    return (
      (filters.fullName === "" || eng.fullName?.toLowerCase().includes(filters.fullName.toLowerCase())) &&
      (filters.department === "" || eng.department?.toLowerCase().includes(filters.department.toLowerCase())) &&
      (filters.role === "" || eng.assignRole?.toLowerCase().includes(filters.role.toLowerCase()))
    );
  });

  const totalPages = Math.ceil(filteredEngineers.length / engineersPerPage);
  const indexOfLastEngineer = currentPage * engineersPerPage;
  const indexOfFirstEngineer = indexOfLastEngineer - engineersPerPage;
  const currentEngineers = filteredEngineers.slice(indexOfFirstEngineer, indexOfLastEngineer);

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
            <FaUserCog className="text-blue-600" /> All Engineers
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Overview and track engineer assignments</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Engineers" count={summary.total} icon={<FaUsers size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Departments" count={summary.departments} icon={<FaBuilding size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Active Projects" count={summary.projects} icon={<FaProjectDiagram size={24} />} colorClass="text-indigo-600" />
        <SummaryCard title="Plazas" count={summary.plazas} icon={<FaBuilding size={24} />} colorClass="text-amber-500" />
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
            name="role" 
            placeholder="Search Role" 
            value={filters.role} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredEngineers.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No engineers found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 whitespace-nowrap text-left">Full Name</th>
                  <th className="p-3 hidden sm:table-cell text-left">Username</th>
                  <th className="p-3 text-left">Designation</th>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 hidden sm:table-cell text-left">Role</th>
                  <th className="p-3 hidden sm:table-cell text-left">Project</th>
                  <th className="p-3 hidden sm:table-cell text-left">Plaza</th>
                  <th className="p-3 hidden sm:table-cell text-left">From</th>
                  <th className="p-3 text-center">View</th>
                </tr>
              </thead>

              <tbody>
                {currentEngineers.map((eng) => (
                  <tr
                    key={eng._id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm"
                  >
                    <td className="p-3 whitespace-nowrap font-semibold">{eng.fullName}</td>
                    <td className="p-3 hidden sm:table-cell">{eng.username}</td>
                    <td className="p-3">{eng.designation}</td>
                    <td className="p-3">{eng.department}</td>
                    <td className="p-3 hidden sm:table-cell text-blue-600 font-medium">{eng.assignRole}</td>
                    <td className="p-3 hidden sm:table-cell">{eng.project}</td>
                    <td className="p-3 hidden sm:table-cell">{eng.plaza}</td>
                    <td className="p-3 hidden sm:table-cell">
                      {eng.fromDate ? new Date(eng.fromDate).toLocaleDateString() : "-"}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedEngineer(eng)}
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
        {filteredEngineers.length > engineersPerPage && (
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

      {/* ===== Engineer Modal ===== */}
      {selectedEngineer && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-800">{selectedEngineer.fullName}</h3>
                <p className="text-slate-500 text-sm font-medium mt-1">
                  {selectedEngineer.designation || "N/A"} - {selectedEngineer.department || "N/A"}
                </p>
              </div>
              <button
                onClick={() => setSelectedEngineer(null)}
                className="ml-auto px-5 py-2 bg-red-500 text-white font-semibold rounded-md text-sm hover:bg-red-600 transition"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <Section title="👤 Basic Details">
                <GridRow label="Username" value={selectedEngineer.username} />
                <GridRow label="Designation" value={selectedEngineer.designation} />
                <GridRow label="Department" value={selectedEngineer.department} />
              </Section>

              <Section title="🛠 Role Details">
                <GridRow label="Assign Role" value={selectedEngineer.assignRole} />
                <GridRow label="Project" value={selectedEngineer.project} />
                <GridRow label="Plaza" value={selectedEngineer.plaza} />
                <GridRow label="Office" value={selectedEngineer.office} />
                <GridRow label="Assigned By" value={selectedEngineer.assignedBy} />
                <GridRow
                  label="From Date"
                  value={
                    selectedEngineer.fromDate
                      ? new Date(selectedEngineer.fromDate).toLocaleDateString()
                      : "Not Assigned"
                  }
                />
              </Section>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

// Section wrapper
const Section = ({ title, children }) => (
  <div>
    <h4 className="text-sm font-bold text-slate-800 mb-2 border-b border-slate-200 pb-2">
      {title}
    </h4>
    <div className="grid grid-cols-1 gap-2">
      {children}
    </div>
  </div>
);

// Label + Value row
const GridRow = ({ label, value }) => (
  <div className="flex justify-between items-center py-1 border-b border-slate-50">
    <span className="text-slate-500 font-medium text-sm">
      {label}:
    </span>
    <span className="text-slate-800 font-semibold text-sm">
      {value || "Not Assigned"}
    </span>
  </div>
);

export default AllEngineers;
