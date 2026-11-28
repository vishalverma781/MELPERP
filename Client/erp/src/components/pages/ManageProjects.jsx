import React, { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaEye, FaProjectDiagram, FaCheckCircle, FaHourglassHalf, FaPauseCircle } from "react-icons/fa";

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB"); // DD/MM/YYYY
};

const ManageProjects = () => {
  const [projects, setProjects] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState(null);
  const [editProject, setEditProject] = useState(null);
  const [formData, setFormData] = useState({
    projectName: "",
    piuName: "",
    clientName: "",
    location: "",
    startDate: "",
    assignedTo: "",
    status: "",
  });

  const projectsPerPage = 10;

  const [filters, setFilters] = useState({ projectName: "", clientName: "", location: "" });
  const [summary, setSummary] = useState({ total: 0, ongoing: 0, completed: 0, onHold: 0 });

  // Fetch projects from API
// ✅ Fetch projects from backend API
  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch");

      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching projects:", err);
      alert("❌ Failed to fetch projects");
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const totalPages = Math.ceil(projects.length / projectsPerPage);
  const indexOfLast = currentPage * projectsPerPage;
  const indexOfFirst = indexOfLast - projectsPerPage;
  let currentProjects = projects.slice(indexOfFirst, indexOfLast);

  useEffect(() => {
    if (projects.length >= 0) {
      const ongoing = projects.filter(p => p.status === 'Running').length;
      const completed = projects.filter(p => p.status === 'Close').length;
      const onHold = projects.filter(p => p.status === 'New' || !p.status).length;
      setSummary({ total: projects.length, ongoing, completed, onHold });
    }
  }, [projects]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredProjects = projects.filter((project) => {
    return (
      (filters.projectName === "" || project.projectName?.toLowerCase().includes(filters.projectName.toLowerCase())) &&
      (filters.clientName === "" || project.clientName?.toLowerCase().includes(filters.clientName.toLowerCase())) &&
      (filters.location === "" || project.location?.toLowerCase().includes(filters.location.toLowerCase()))
    );
  });

  currentProjects = filteredProjects.slice((currentPage - 1) * projectsPerPage, currentPage * projectsPerPage);
  const totalFilteredPages = Math.ceil(filteredProjects.length / projectsPerPage);

  const handleNext = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  const handleDelete = async (_id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/projects/${_id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        alert("Project deleted successfully");
        fetchProjects();
      } else {
        alert(data.message || "Failed to delete project");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting project");
    }
  };

  const handleEdit = (project) => {
    setEditProject(project);
    setFormData({
      ...project,
      startDate: project.startDate?.split("T")[0] || "",
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/projects/${editProject._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Project updated successfully");
        fetchProjects();
        setEditProject(null);
      } else {
        alert(data.message || "Failed to update project");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating project");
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

    <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
      <div className="z-10 text-center sm:text-left">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">📂 Manage Projects</h1>
        <p className="text-slate-500 text-sm mt-1 font-medium">Overview and track your ongoing projects</p>
      </div>
    </div>

    {/* Summary Cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <SummaryCard title="Total Projects" count={summary.total} icon={<FaProjectDiagram size={24} />} colorClass="text-blue-600" />
      <SummaryCard title="Running" count={summary.ongoing} icon={<FaHourglassHalf size={24} />} colorClass="text-emerald-600" />
      <SummaryCard title="Closed" count={summary.completed} icon={<FaCheckCircle size={24} />} colorClass="text-indigo-600" />
      <SummaryCard title="New" count={summary.onHold} icon={<FaPauseCircle size={24} />} colorClass="text-amber-500" />
    </div>

    {/* Filters */}
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
          name="clientName" 
          placeholder="Search Client Name" 
          value={filters.clientName} 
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

    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {filteredProjects.length === 0 ? (
        <p className="p-8 text-center text-slate-500 text-sm">
          No projects found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-gray-800 text-white text-sm sm:text-base">
                <th className="p-3 text-left whitespace-nowrap">Project</th>
                <th className="p-3 hidden sm:table-cell">PIU</th>
                <th className="p-3 hidden md:table-cell">Client</th>
                <th className="p-3 hidden lg:table-cell">Location</th>
                <th className="p-3 hidden xl:table-cell">Start</th>
                <th className="p-3 hidden md:table-cell">Assigned</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-center">View</th>
                <th className="p-3 text-center">Edit</th>
                <th className="p-3 text-center">Del</th>
              </tr>
            </thead>

            <tbody>
              {currentProjects.map((project) => (
                <tr
                  key={project._id}
                  className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm"
                >
                  <td className="py-3 px-3 whitespace-nowrap">{project.projectName}</td>
                  <td className="py-3 px-3 hidden sm:table-cell">{project.piuName}</td>
                  <td className="py-3 px-3 hidden md:table-cell">{project.clientName}</td>
                  <td className="py-3 px-3 hidden lg:table-cell">{project.location}</td>
                  <td className="py-3 px-3 hidden xl:table-cell">
                    {formatDate(project.startDate)}
                  </td>
                  <td className="py-3 px-3 hidden md:table-cell">{project.assignedTo}</td>
                  <td className="py-3 px-3 font-semibold text-center">
                    <span className={`px-2 py-1 rounded-full text-xs ${project.status === 'Running' ? 'bg-green-100 text-green-700' : project.status === 'Close' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {project.status || 'New'}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <button onClick={() => setSelectedProject(project)} className="text-green-600 hover:text-green-800">
                      <FaEye size={14} />
                    </button>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <button onClick={() => handleEdit(project)} className="text-blue-600 hover:text-blue-800">
                      <FaEdit size={14} />
                    </button>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <button onClick={() => handleDelete(project._id)} className="text-red-600 hover:text-red-800">
                      <FaTrash size={14} />
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {filteredProjects.length > projectsPerPage && (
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

          <span className="text-xs text-slate-700">
            Page {currentPage} of {totalFilteredPages}
          </span>

          <button
            onClick={handleNext}
            disabled={currentPage === totalFilteredPages}
            className={`px-3 py-1 rounded text-xs text-white ${
              currentPage === totalFilteredPages ? "bg-slate-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            Next
          </button>
        </div>
      )}
    </div>

    {/* View Modal */}
    {selectedProject && (
      <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
        <div className="bg-white p-6 rounded-xl shadow-xl w-[90%] max-w-md">
          <h3 className="text-xl font-bold mb-4 text-center">Project Details</h3>

          <div className="space-y-2 text-sm text-gray-700">
            <p><b>Project:</b> {selectedProject.projectName}</p>
            <p><b>PIU:</b> {selectedProject.piuName}</p>
            <p><b>Client:</b> {selectedProject.clientName}</p>
            <p><b>Location:</b> {selectedProject.location}</p>
            <p><b>Start Date:</b> {formatDate(selectedProject.startDate)}</p>
            <p><b>Assigned:</b> {selectedProject.assignedTo}</p>
            <p><b>Status:</b> {selectedProject.status || 'New'}</p>
          </div>

          <div className="mt-5 text-center">
            <button
              onClick={() => setSelectedProject(null)}
              className="px-5 py-2 bg-red-500 text-white rounded-md text-sm font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )}

    {/* Edit Modal (same logic only compact styling) */}
    {editProject && (
      <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">
        <div className="bg-white p-5 rounded-xl shadow-xl w-[85%] max-w-md">
          <h3 className="text-lg font-bold mb-4 text-center">Edit Project</h3>

          <div className="space-y-3 text-sm">
            {["projectName", "piuName", "clientName", "location", "assignedTo"].map((field) => (
              <div key={field}>
                <label className="block mb-1 font-semibold text-xs capitalize">
                  {field.replace(/([A-Z])/g, " $1")}
                </label>
                <input
                  type="text"
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  className="w-full px-2 py-1 border rounded text-sm"
                />
              </div>
            ))}

            <div>
              <label className="block mb-1 font-semibold text-xs">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-2 py-1 border rounded text-sm"
              />
            </div>

            <div>
              <label className="block mb-1 font-semibold text-xs">Status</label>
              <select
                name="status"
                value={formData.status || "New"}
                onChange={handleChange}
                className="w-full px-2 py-1 border rounded text-sm bg-white"
              >
                <option value="New">New</option>
                <option value="Running">Running</option>
                <option value="Close">Close</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={handleSave}
              className="px-4 py-1.5 bg-blue-600 text-white rounded text-sm font-semibold"
            >
              Save
            </button>
            <button
              onClick={() => setEditProject(null)}
              className="px-4 py-1.5 bg-red-500 text-white rounded text-sm font-semibold"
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

export default ManageProjects;
