import React, { useState, useEffect } from "react";
import { FaEye, FaTrash, FaBuilding, FaProjectDiagram, FaUsers, FaMapMarkerAlt } from "react-icons/fa";

const AllPlaza = () => {
  const [plazas, setPlazas] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPlaza, setSelectedPlaza] = useState(null);
  const plazasPerPage = 10;

  const [filters, setFilters] = useState({ plazaName: "", projectName: "", location: "" });
  const [summary, setSummary] = useState({ totalPlazas: 0, totalProjects: 0, totalEmployees: 0, locations: 0 });

  const fetchPlazas = async () => {
    try {
      const token = localStorage.getItem("token");

      const plazaRes = await fetch(`${import.meta.env.VITE_API_URL}/plazas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const plazasData = await plazaRes.json();

      const roleRes = await fetch(`${import.meta.env.VITE_API_URL}/roles`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const rolesData = await roleRes.json();

      const plazasWithCount = plazasData.map((plaza) => {
        const employeesInPlaza = rolesData.filter(
          (role) => role.assignedPlaza?._id === plaza._id
        );
        return {
          ...plaza,
          totalEmployees: employeesInPlaza.length,
          employeeList: employeesInPlaza,
        };
      });

      setPlazas(plazasWithCount);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch plazas ❌");
    }
  };

  useEffect(() => {
    fetchPlazas();
  }, []);

  useEffect(() => {
    if (plazas.length > 0) {
      const uniqueProjects = new Set(plazas.map(p => p.projectId?._id).filter(Boolean)).size;
      const uniqueLocations = new Set(plazas.map(p => p.projectId?.location).filter(Boolean)).size;
      const totalEmp = plazas.reduce((sum, p) => sum + (p.totalEmployees || 0), 0);

      setSummary({ 
        totalPlazas: plazas.length, 
        totalProjects: uniqueProjects, 
        totalEmployees: totalEmp, 
        locations: uniqueLocations 
      });
    }
  }, [plazas]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this plaza?")) return;
    try {
      const token = localStorage.getItem("token");
      await fetch(`${import.meta.env.VITE_API_URL}/plazas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlazas(plazas.filter((p) => p._id !== id));
      alert("Plaza deleted successfully ✅");
    } catch (err) {
      console.error(err);
      alert("Failed to delete plaza ❌");
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredPlazas = plazas.filter((plaza) => {
    return (
      (filters.plazaName === "" || plaza.plazaName?.toLowerCase().includes(filters.plazaName.toLowerCase())) &&
      (filters.projectName === "" || plaza.projectId?.projectName?.toLowerCase().includes(filters.projectName.toLowerCase())) &&
      (filters.location === "" || plaza.projectId?.location?.toLowerCase().includes(filters.location.toLowerCase()))
    );
  });

  const totalPages = Math.ceil(filteredPlazas.length / plazasPerPage);
  const indexOfLastPlaza = currentPage * plazasPerPage;
  const indexOfFirstPlaza = indexOfLastPlaza - plazasPerPage;
  const currentPlazas = filteredPlazas.slice(indexOfFirstPlaza, indexOfLastPlaza);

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
            <FaBuilding className="text-blue-600" /> All Plazas
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Manage and monitor toll plazas</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Plazas" count={summary.totalPlazas} icon={<FaBuilding size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Active Projects" count={summary.totalProjects} icon={<FaProjectDiagram size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Total Employees" count={summary.totalEmployees} icon={<FaUsers size={24} />} colorClass="text-indigo-600" />
        <SummaryCard title="Locations" count={summary.locations} icon={<FaMapMarkerAlt size={24} />} colorClass="text-amber-500" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input 
            type="text" 
            name="plazaName" 
            placeholder="Search Plaza Name" 
            value={filters.plazaName} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <input 
            type="text" 
            name="projectName" 
            placeholder="Search Project Name" 
            value={filters.projectName} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
          <input 
            type="text" 
            name="location" 
            placeholder="Search Location" 
            value={filters.location} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredPlazas.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No plazas found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 text-left">Plaza</th>
                  <th className="p-3 text-left">Project</th>
                  <th className="p-3 hidden sm:table-cell text-left">PIU</th>
                  <th className="p-3 hidden sm:table-cell text-left">Location</th>
                  <th className="p-3 hidden sm:table-cell text-left">Employees</th>
                  <th className="p-3 text-center">View</th>
                  <th className="p-3 text-center">Delete</th>
                </tr>
              </thead>

              <tbody>
                {currentPlazas.map((plaza) => (
                  <tr key={plaza._id} className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm">
                    <td className="p-3 font-semibold">{plaza.plazaName}</td>
                    <td className="p-3">{plaza.projectId?.projectName || "-"}</td>
                    <td className="p-3 hidden sm:table-cell">{plaza.projectId?.piuName || "-"}</td>
                    <td className="p-3 hidden sm:table-cell">{plaza.projectId?.location || "-"}</td>
                    <td className="p-3 hidden sm:table-cell font-medium">{plaza.totalEmployees || 0}</td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedPlaza(plaza)}
                        className="text-green-600 hover:text-green-800 transition"
                      >
                        <FaEye size={16} />
                      </button>
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => handleDelete(plaza._id)}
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
        {filteredPlazas.length > plazasPerPage && (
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
      {selectedPlaza && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 text-sm">
            <h3 className="text-xl font-bold mb-5 text-center text-slate-800">
              Plaza Details
            </h3>

            <div className="space-y-3 text-slate-800 font-medium">
              <p><span className="font-semibold">Plaza:</span> {selectedPlaza.plazaName}</p>
              <p><span className="font-semibold">Project:</span> {selectedPlaza.projectId?.projectName || "-"}</p>
              <p><span className="font-semibold">PIU:</span> {selectedPlaza.projectId?.piuName || "-"}</p>
              <p><span className="font-semibold">Location:</span> {selectedPlaza.projectId?.location || "-"}</p>
              <p><span className="font-semibold">Total Employees:</span> {selectedPlaza.totalEmployees || 0}</p>

              <div className="pt-2 border-t border-slate-100 mt-3">
                <p className="font-semibold mb-2">Employees Assigned:</p>
                {selectedPlaza.employeeList?.length > 0 ? (
                  <ul className="list-disc list-inside space-y-1 text-slate-600 pl-2">
                    {selectedPlaza.employeeList.map((emp, idx) => (
                      <li key={idx}>
                        {emp.employeeId?.fullName || emp.name}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500">No employees assigned yet.</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <button
                onClick={() => setSelectedPlaza(null)}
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

export default AllPlaza;
