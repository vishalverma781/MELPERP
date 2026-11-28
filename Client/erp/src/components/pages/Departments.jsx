import React, { useState, useEffect } from "react";
import {
  FaBuilding,
  FaUsers,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaLayerGroup,
  FaExclamationCircle,
  FaTimes,
  FaCheckCircle,
  FaEye,
  FaEnvelope,
  FaPhoneAlt,
  FaIdBadge,
  FaCalendarAlt,
  FaUserTag,
} from "react-icons/fa";
import axios from "axios";
import Swal from "sweetalert2";
import { getImageSrc } from "../../utils/imageHelper";

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add / Edit Modal state
  const [showForm, setShowForm] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [formData, setFormData] = useState({ name: "" });

  // View Department Employees Modal state
  const [selectedDeptEmployees, setSelectedDeptEmployees] = useState(null);
  const [empSearchTerm, setEmpSearchTerm] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const departmentsPerPage = 7;

  // Fetch departments & employees
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, empRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/departments`),
        axios.get(`${import.meta.env.VITE_API_URL}/employees`),
      ]);
      setDepartments(Array.isArray(deptRes.data) ? deptRes.data : []);
      setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
    } catch (err) {
      console.error("Error fetching departments data:", err);
      Swal.fire({
        title: "Error",
        text: "Failed to load departments or employees data",
        icon: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Delete department
  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete Department?",
      text: `Are you sure you want to delete "${name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/departments/${id}`);
      setDepartments((prev) => prev.filter((d) => d._id !== id));
      Swal.fire({
        title: "Deleted!",
        text: `Department "${name}" has been removed.`,
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error("Error deleting department:", err);
      Swal.fire({
        title: "Failed",
        text: err.response?.data?.message || "Failed to delete department.",
        icon: "error",
      });
    }
  };

  // Open form modal (Add / Edit)
  const handleOpenForm = (dept = null) => {
    if (dept) {
      setFormData({ name: dept.name });
      setEditDept(dept);
    } else {
      setFormData({ name: "" });
      setEditDept(null);
    }
    setShowForm(true);
  };

  // Submit form (Add / Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = formData.name.trim();
    if (!trimmedName) return;

    try {
      if (editDept) {
        const res = await axios.put(
          `${import.meta.env.VITE_API_URL}/departments/${editDept._id}`,
          { name: trimmedName }
        );
        setDepartments((prev) =>
          prev.map((d) => (d._id === editDept._id ? res.data : d))
        );
        Swal.fire({
          title: "Updated!",
          text: "Department updated successfully",
          icon: "success",
          timer: 1600,
          showConfirmButton: false,
        });
      } else {
        const res = await axios.post(
          `${import.meta.env.VITE_API_URL}/departments`,
          { name: trimmedName }
        );
        setDepartments((prev) => [...prev, res.data]);
        Swal.fire({
          title: "Created!",
          text: "New department added successfully",
          icon: "success",
          timer: 1600,
          showConfirmButton: false,
        });
      }

      setShowForm(false);
      setFormData({ name: "" });
      setEditDept(null);
    } catch (err) {
      console.error("Error saving department:", err);
      Swal.fire({
        title: "Error",
        text: err.response?.data?.message || "Failed to save department",
        icon: "error",
      });
    }
  };

  // Open employee list modal for a specific department
  const handleViewEmployees = (dept) => {
    setSelectedDeptEmployees(dept);
    setEmpSearchTerm("");
  };

  // Function to get employees belonging to a specific department
  const getEmployeesInDept = (deptName) => {
    if (!deptName) return [];
    return employees.filter(
      (emp) =>
        emp.department &&
        emp.department.trim().toLowerCase() === deptName.trim().toLowerCase()
    );
  };

  // Summary Metrics
  const totalDepartments = departments.length;
  const totalEmployees = employees.length;
  const emptyDepartments = departments.filter(
    (d) => getEmployeesInDept(d.name).length === 0
  ).length;
  const staffedDepartments = totalDepartments - emptyDepartments;

  // Filtered Departments
  const filteredDepartments = departments.filter((dept) =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredDepartments.length / departmentsPerPage) || 1;
  const indexOfLastDept = currentPage * departmentsPerPage;
  const indexOfFirstDept = indexOfLastDept - departmentsPerPage;
  const currentDepartments = filteredDepartments.slice(
    indexOfFirstDept,
    indexOfLastDept
  );

  // Selected department employees filtered by inner modal search
  const activeDeptEmployees = selectedDeptEmployees
    ? getEmployeesInDept(selectedDeptEmployees.name).filter((emp) => {
        const query = empSearchTerm.toLowerCase();
        return (
          emp.fullName?.toLowerCase().includes(query) ||
          emp.employeeId?.toLowerCase().includes(query) ||
          emp.email?.toLowerCase().includes(query) ||
          emp.designation?.toLowerCase().includes(query) ||
          emp.phone?.includes(query)
        );
      })
    : [];

  const SummaryCard = ({ title, count, subtitle, icon, gradient, colorClass }) => (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
      <div>
        <p className="text-slate-500 text-xs font-semibold tracking-wide uppercase">
          {title}
        </p>
        <h3 className={`text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight ${colorClass}`}>
          {count}
        </h3>
        {subtitle && (
          <p className="text-[11px] text-slate-400 font-medium mt-1">
            {subtitle}
          </p>
        )}
      </div>
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md ${gradient}`}
      >
        {icon}
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8">
      {/* Top Banner Header */}
      <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden gap-4">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 rounded-full bg-gradient-to-br from-blue-100/50 via-indigo-100/30 to-transparent pointer-events-none"></div>

        <div className="z-10 text-center sm:text-left flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
            <FaBuilding className="text-xl" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
              Departments
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-0.5">
              Manage company divisions, teams & employee allocation
            </p>
          </div>
        </div>

        <div className="z-10">
          <button
            onClick={() => handleOpenForm()}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-blue-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <FaPlus className="text-xs" />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      {/* Summary Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
        <SummaryCard
          title="Total Departments"
          count={totalDepartments}
          subtitle="Configured in organization"
          icon={<FaLayerGroup size={20} />}
          gradient="bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-blue-500/30"
          colorClass="text-slate-800"
        />
        <SummaryCard
          title="Total Employees"
          count={totalEmployees}
          subtitle="Across all branches"
          icon={<FaUsers size={20} />}
          gradient="bg-gradient-to-tr from-emerald-500 to-teal-600 shadow-emerald-500/30"
          colorClass="text-emerald-600"
        />
        <SummaryCard
          title="Active / Staffed"
          count={staffedDepartments}
          subtitle="Departments with staff"
          icon={<FaCheckCircle size={20} />}
          gradient="bg-gradient-to-tr from-indigo-500 to-purple-600 shadow-indigo-500/30"
          colorClass="text-indigo-600"
        />
        <SummaryCard
          title="Vacant Units"
          count={emptyDepartments}
          subtitle="No employees assigned yet"
          icon={<FaExclamationCircle size={20} />}
          gradient="bg-gradient-to-tr from-amber-500 to-orange-600 shadow-amber-500/30"
          colorClass="text-amber-500"
        />
      </div>

      {/* Table Container Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Table Top Controls & Search Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="relative w-full sm:w-80">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              placeholder="Search department..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="text-xs font-semibold text-slate-500 flex items-center gap-2">
            <span>
              Showing{" "}
              <strong className="text-slate-700">
                {filteredDepartments.length === 0
                  ? 0
                  : indexOfFirstDept + 1}
                -
                {Math.min(indexOfLastDept, filteredDepartments.length)}
              </strong>{" "}
              of <strong className="text-slate-700">{filteredDepartments.length}</strong>
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5 text-center sm:text-left">
                  Employees <span className="text-[10px] lowercase text-slate-400">(click badge to view)</span>
                </th>
                <th className="px-6 py-3.5 text-center w-24">View Staff</th>
                <th className="px-6 py-3.5 text-center w-20">Edit</th>
                <th className="px-6 py-3.5 text-center w-20">Delete</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-7 h-7 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs font-medium">Loading departments...</span>
                    </div>
                  </td>
                </tr>
              ) : currentDepartments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FaLayerGroup className="text-3xl text-slate-300" />
                      <p className="text-sm font-semibold text-slate-600">
                        {searchTerm
                          ? `No department matches "${searchTerm}"`
                          : "No departments created yet"}
                      </p>
                      <p className="text-xs text-slate-400">
                        Click "+ Add Department" above to create one.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentDepartments.map((dept) => {
                  const deptEmps = getEmployeesInDept(dept.name);
                  const empCount = deptEmps.length;
                  return (
                    <tr
                      key={dept._id}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Department Name with initial avatar */}
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-sm border border-blue-100/60 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-200">
                            {dept.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 text-[14px]">
                              {dept.name}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Employees Pill Badge (Clickable) */}
                      <td className="px-6 py-4 text-center sm:text-left">
                        <button
                          onClick={() => handleViewEmployees(dept)}
                          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer hover:shadow-sm transform hover:scale-[1.02] active:scale-[0.98] ${
                            empCount > 0
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/70 hover:bg-emerald-100"
                              : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                          }`}
                          title={`Click to view all employees in ${dept.name}`}
                        >
                          <FaUsers className="text-[12px]" />
                          <span>
                            {empCount} {empCount === 1 ? "Employee" : "Employees"}
                          </span>
                          <span className="text-[11px] underline opacity-80 font-normal">
                            View
                          </span>
                        </button>
                      </td>

                      {/* View Staff Action Button */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleViewEmployees(dept)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all duration-200 shadow-sm"
                          title={`View ${dept.name} Employees`}
                        >
                          <FaEye className="text-xs" />
                        </button>
                      </td>

                      {/* Edit Action Button */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleOpenForm(dept)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-200 shadow-sm"
                          title="Edit Department"
                        >
                          <FaEdit className="text-xs" />
                        </button>
                      </td>

                      {/* Delete Action Button */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleDelete(dept._id, dept.name)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-all duration-200 shadow-sm"
                          title="Delete Department"
                        >
                          <FaTrash className="text-xs" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Modern Pagination Footer */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-xs text-slate-500 font-medium">
              Page <strong className="text-slate-700">{currentPage}</strong> of{" "}
              <strong className="text-slate-700">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                  currentPage === 1
                    ? "bg-slate-100 text-slate-400 border-slate-200/60 cursor-not-allowed"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm"
                }`}
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        currentPage === pageNum
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/30"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                )}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                  currentPage === totalPages
                    ? "bg-slate-100 text-slate-400 border-slate-200/60 cursor-not-allowed"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 🌟 MODAL: View Employees of Selected Department 🌟 */}
      {selectedDeptEmployees && (
        <div className="fixed inset-0 backdrop-blur-md bg-slate-900/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col border border-slate-100 overflow-hidden transform transition-all">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 text-lg">
                  <FaUsers />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">
                      {selectedDeptEmployees.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {getEmployeesInDept(selectedDeptEmployees.name).length} Employees
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Staff members allocated to this department
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedDeptEmployees(null)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                title="Close"
              >
                <FaTimes size={16} />
              </button>
            </div>

            {/* Modal Search Bar */}
            <div className="px-6 py-3 border-b border-slate-100 bg-white">
              <div className="relative">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                <input
                  type="text"
                  placeholder="Search staff by name, ID, designation, email..."
                  value={empSearchTerm}
                  onChange={(e) => setEmpSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
              </div>
            </div>

            {/* Modal Content / Employees List */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              {activeDeptEmployees.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3 text-2xl">
                    <FaUsers />
                  </div>
                  <h4 className="text-base font-bold text-slate-700">
                    {empSearchTerm
                      ? `No staff matches "${empSearchTerm}"`
                      : "No Employees in this Department"}
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                    {empSearchTerm
                      ? "Try searching with a different name or ID."
                      : `No employees are currently tagged under "${selectedDeptEmployees.name}". You can assign them from the Add/Manage Employees page.`}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDeptEmployees.map((emp) => (
                    <div
                      key={emp._id}
                      className="p-4 rounded-2xl border border-slate-200/70 bg-white hover:border-emerald-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
                    >
                      {/* Top Info */}
                      <div className="flex items-start gap-3">
                        {/* Avatar */}
                        {emp.profilePic ? (
                          <img
                            src={getImageSrc(emp.profilePic)}
                            alt={emp.fullName}
                            className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                            onError={(e) => {
                              e.target.style.display = "none";
                              e.target.nextElementSibling.style.display = "flex";
                            }}
                          />
                        ) : null}
                        <div
                          className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 text-white font-black text-base flex items-center justify-center shadow-sm shrink-0"
                          style={{ display: emp.profilePic ? "none" : "flex" }}
                        >
                          {emp.fullName ? emp.fullName.charAt(0).toUpperCase() : "U"}
                        </div>

                        {/* Name & ID */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h4 className="font-extrabold text-slate-800 text-sm truncate group-hover:text-emerald-700 transition-colors">
                              {emp.fullName}
                            </h4>
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                emp.isActive !== false ? "bg-emerald-500" : "bg-rose-500"
                              }`}
                              title={emp.isActive !== false ? "Active Employee" : "Inactive Employee"}
                            />
                          </div>

                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                              <FaIdBadge className="text-[10px] text-slate-400" />
                              {emp.employeeId || "No ID"}
                            </span>
                          </div>

                          <div className="mt-1">
                            <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                              {emp.designation || "Staff Member"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Contact Details Footer */}
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                        {emp.email && (
                          <a
                            href={`mailto:${emp.email}`}
                            className="flex items-center gap-2 truncate hover:text-blue-600 transition-colors"
                            title={emp.email}
                          >
                            <FaEnvelope className="text-slate-400 text-[11px] shrink-0" />
                            <span className="truncate">{emp.email}</span>
                          </a>
                        )}
                        {emp.phone && (
                          <a
                            href={`tel:${emp.phone}`}
                            className="flex items-center gap-2 truncate hover:text-emerald-600 transition-colors"
                          >
                            <FaPhoneAlt className="text-slate-400 text-[10px] shrink-0" />
                            <span>{emp.phone}</span>
                          </a>
                        )}
                        {emp.joinDate && (
                          <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-0.5">
                            <FaCalendarAlt className="text-[10px] shrink-0" />
                            <span>Joined: {new Date(emp.joinDate).toLocaleDateString("en-GB")}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center text-xs text-slate-500">
              <span>
                Total Displayed: <strong className="text-slate-700">{activeDeptEmployees.length}</strong>
              </span>
              <button
                onClick={() => setSelectedDeptEmployees(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors shadow-sm"
              >
                Close List
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Add / Edit Department Modal */}
      {showForm && (
        <div className="fixed inset-0 backdrop-blur-md bg-slate-900/40 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-7 w-full max-w-md border border-slate-100 transform transition-all">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                  <FaBuilding />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-800 tracking-tight">
                    {editDept ? "Edit Department" : "Add Department"}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    {editDept
                      ? "Update existing department details"
                      : "Create a new organizational division"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <FaTimes />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Department Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Software Development, HR, Finance..."
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
                  autoFocus
                  required
                />
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/30 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {editDept ? "Update Department" : "Save Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Departments;
