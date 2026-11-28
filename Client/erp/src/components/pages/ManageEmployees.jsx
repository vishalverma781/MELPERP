import React, { useState, useEffect } from "react";
import { FaEye, FaEdit, FaTrash, FaUsers, FaUserCheck, FaUserPlus, FaBuilding } from "react-icons/fa";
import axios from "axios";
import { getImageSrc, getDocumentSrc } from "../../utils/imageHelper";

// ✅ Date formatter
const formatDate = (val) => {
  if (!val) return "";
  const d = new Date(val);
  return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

const ManageEmployees = ({ employees: propEmployees, setEmployees: propSetEmployees }) => {
  const [employees, setEmployees] = useState(propEmployees && propEmployees.length > 0 ? propEmployees : []);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editEmployee, setEditEmployee] = useState(null);
  const [deleteEmployee, setDeleteEmployee] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 10;

  const [filters, setFilters] = useState({ employeeName: "", department: "", designation: "" });
  const [summary, setSummary] = useState({ total: 0, active: 0, newJoiners: 0, departmentsCount: 0 });

  // Sync with propEmployees if provided
  useEffect(() => {
    if (propEmployees && propEmployees.length > 0) {
      setEmployees(propEmployees);
    }
  }, [propEmployees]);

  // ✅ Fetch all employees from backend
  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/employees`)
      .then((res) => {
        if (Array.isArray(res.data)) {
          setEmployees(res.data);
          if (propSetEmployees) propSetEmployees(res.data);
        }
      })
      .catch((err) => console.error("Error fetching employees:", err));
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      const total = employees.length;
      const active = employees.length;
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      const newJoiners = employees.filter(emp => {
        if (!emp.joinDate) return false;
        const joinDate = new Date(emp.joinDate);
        return joinDate.getMonth() === currentMonth && joinDate.getFullYear() === currentYear;
      }).length;
      const departmentsCount = new Set(employees.map(emp => emp.department).filter(Boolean)).size;
      setSummary({ total, active, newJoiners, departmentsCount });
    }
  }, [employees]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredEmployees = employees.filter((emp) => {
    return (
      (filters.employeeName === "" || (emp.fullName && emp.fullName.toLowerCase().includes(filters.employeeName.toLowerCase()))) &&
      (filters.department === "" || emp.department === filters.department) &&
      (filters.designation === "" || emp.designation === filters.designation)
    );
  });

  const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);
  const indexOfLastEmployee = currentPage * employeesPerPage;
  const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;
  const currentEmployees = filteredEmployees.slice(
    indexOfFirstEmployee,
    indexOfLastEmployee
  );

  const handleNext = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () =>
    currentPage > 1 && setCurrentPage(currentPage - 1);

  // ✅ Edit save (PUT API call)
  const handleSaveEdit = async () => {
    try {
      const formData = new FormData();

      // ✅ sab fields append karo
      for (const key in editEmployee) {
        if (editEmployee[key] !== undefined && editEmployee[key] !== null) {
          if (key === "dob" || key === "joinDate") {
            // date ko string ISO format me bhejo
            formData.append(key, new Date(editEmployee[key]).toISOString());
          } else if (key === "profilePic" || key === "document") {
            formData.append(key, editEmployee[key]);
          } else {
            formData.append(key, editEmployee[key]);
          }
        }
      }

      if (editEmployee.profilePicBase64) {
        formData.append("profilePicBase64", editEmployee.profilePicBase64);
      }

      await axios.put(
        `${import.meta.env.VITE_API_URL}/employees/${editEmployee._id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setEmployees((prev) =>
        prev.map((emp) =>
          emp._id === editEmployee._id ? { ...emp, ...editEmployee } : emp
        )
      );
      setEditEmployee(null);
      alert("✅ Employee updated successfully!");
    } catch (error) {
      console.error("Error updating employee:", error.response?.data || error);
      alert("❌ Error updating employee");
    }
  };


  // ✅ Delete confirm (DELETE API call)
  const handleConfirmDelete = async () => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/employees/${deleteEmployee._id}`
      );
      setEmployees((prev) =>
        prev.filter((emp) => emp._id !== deleteEmployee._id)
      );
      setDeleteEmployee(null);
      alert("🗑️ Employee deleted successfully!");
    } catch (error) {
      console.error("Error deleting employee:", error);
      alert("❌ Error deleting employee");
    }
  };

  // ✅ Open edit modal with safe copy
  const openEdit = (emp) => {
    setEditEmployee({ ...emp });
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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">⚙️ Manage Employees</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Review and manage your workforce</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <SummaryCard title="Total Employees" count={summary.total} icon={<FaUsers size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Active Employees" count={summary.active} icon={<FaUserCheck size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="New Joiners (Month)" count={summary.newJoiners} icon={<FaUserPlus size={24} />} colorClass="text-amber-500" />
        <SummaryCard title="Departments" count={summary.departmentsCount} icon={<FaBuilding size={24} />} colorClass="text-purple-600" />
      </div>

      {/* Filters */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <input
            type="text"
            name="employeeName"
            placeholder="Employee Name"
            value={filters.employeeName}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            name="department"
            value={filters.department}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Departments</option>
            {Array.from(new Set(employees.map(e => e.department).filter(Boolean))).map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select
            name="designation"
            value={filters.designation}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Designations</option>
            {Array.from(new Set(employees.map(e => e.designation).filter(Boolean))).map(desig => (
              <option key={desig} value={desig}>{desig}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredEmployees.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No employees found matching the criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden">

              <thead>
                <tr className="bg-gray-800 text-white text-sm sm:text-base">
                  <th className="p-2 hidden md:table-cell">Profile</th>
                  <th className="p-2 text-left">Full Name</th>
                  <th className="p-2 hidden md:table-cell">Email</th>
                  <th className="p-2 hidden md:table-cell">Phone</th>
                  <th className="p-2 hidden md:table-cell">Department</th>
                  <th className="p-2 hidden md:table-cell">Designation</th>
                  <th className="p-2 text-center">View</th>
                  <th className="p-2 text-center">Edit</th>
                  <th className="p-2 text-center">Delete</th>
                </tr>
              </thead>

              <tbody>
                {currentEmployees.map((emp, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm"
                  >
                    {/* Profile */}
                    <td className="p-2 hidden md:table-cell">
                      {emp.profilePic ? (
                        <img
                          src={getImageSrc(emp.profilePic)}
                          alt={emp.fullName}
                          className="w-9 h-9 rounded-full border object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                            if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = "flex";
                          }}
                        />
                      ) : null}
                      <div
                        className="w-9 h-9 rounded-full border flex items-center justify-center text-[9px] text-gray-400 bg-slate-100"
                        style={{ display: emp.profilePic ? "none" : "flex" }}
                      >
                        {emp.fullName?.charAt(0).toUpperCase() || "?"}
                      </div>
                    </td>

                    <td className="p-2 font-medium">{emp.fullName}</td>
                    <td className="p-2 hidden md:table-cell">{emp.email}</td>

                    <td className="p-2 hidden md:table-cell whitespace-nowrap">
                      {emp.phone}
                    </td>

                    <td className="p-2 hidden md:table-cell">{emp.department}</td>
                    <td className="p-2 hidden md:table-cell">{emp.designation}</td>

                    {/* Actions */}
                    <td className="p-2 text-center">
                      <button
                        onClick={() => setSelectedEmployee(emp)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <FaEye size={14} />
                      </button>
                    </td>

                    <td className="p-2 text-center">
                      <button
                        onClick={() => openEdit(emp)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FaEdit size={14} />
                      </button>
                    </td>

                    <td className="p-2 text-center">
                      <button
                        onClick={() => setDeleteEmployee(emp)}
                        className="text-red-600 hover:text-red-800"
                      >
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
        {filteredEmployees.length > employeesPerPage && (
          <div className="flex justify-center items-center p-4 gap-3 border-t border-slate-100 bg-white">
            <button
              onClick={handlePrev}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded text-xs text-white ${currentPage === 1
                  ? "bg-slate-400"
                  : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
              Previous
            </button>

            <span className="text-xs text-slate-700">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={handleNext}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded text-xs text-white ${currentPage === totalPages
                  ? "bg-slate-400"
                  : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* ===== Modals unchanged ===== */}
      {selectedEmployee && (
        <EmployeeModal
          employee={selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
        />
      )}

      {editEmployee && (
        <EditEmployeeModal
          employee={editEmployee}
          setEmployee={setEditEmployee}
          onSave={handleSaveEdit}
          onClose={() => setEditEmployee(null)}
        />
      )}

      {deleteEmployee && (
        <DeleteEmployeeModal
          employee={deleteEmployee}
          onConfirm={handleConfirmDelete}
          onClose={() => setDeleteEmployee(null)}
        />
      )}

    </div>
  );



};

// ================= MODALS =================
const EmployeeModal = ({ employee, onClose }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">

    <div className="bg-white rounded-xl shadow-xl w-[95%] max-w-3xl p-4 overflow-y-auto max-h-[90vh]">

      {/* ===== Header Section ===== */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-4">

        {/* Profile */}
        <div className="flex flex-col items-center">
          {employee.profilePic ? (
            <img
              src={getImageSrc(employee.profilePic)}
              alt={employee.fullName}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border object-cover"
              onError={(e) => {
                e.target.style.display = "none";
                if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = "flex";
              }}
            />
          ) : null}
          <div
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border flex items-center justify-center text-gray-400 text-xs bg-slate-100"
            style={{ display: employee.profilePic ? "none" : "flex" }}
          >
            {employee.fullName?.charAt(0).toUpperCase() || "?"}
          </div>
        </div>

        {/* Name */}
        <div className="text-center sm:text-left flex-1">
          <h3 className="text-lg sm:text-xl font-bold">
            {employee.fullName}
          </h3>
          <p className="text-gray-600 text-xs sm:text-sm">
            {employee.designation || "N/A"} - {employee.department || "N/A"}
          </p>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
        >
          Close
        </button>
      </div>

      {/* ===== Details Grid ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">

        <Section title="👤 Personal Details">
          <GridRow label="Email" value={employee.email} />
          <GridRow label="Phone" value={employee.phone} />
          <GridRow label="Gender" value={employee.gender} />
          <GridRow label="DOB" value={employee.dob} />
          <GridRow label="City" value={employee.city} />
          <GridRow label="State" value={employee.state} />
          <GridRow label="Street" value={employee.street} />
        </Section>

        <Section title="🎓 Education Details">
          <GridRow label="Qualification" value={employee.qualification} />
          <GridRow label="University" value={employee.university} />
          <GridRow label="Passing Year" value={employee.passingYear} />
        </Section>

        <Section title="💼 Employment Details">
          <GridRow label="Employee ID" value={employee.employeeId} />
          <GridRow label="Username" value={employee.username} />
          <GridRow label="Designation" value={employee.designation} />
          <GridRow label="Department" value={employee.department} />
          <GridRow label="Joining Date" value={employee.joinDate} />
          <GridRow label="Password" value={employee.password} />
        </Section>

        <Section title="🏦 Bank Details">
          <GridRow label="Bank Name" value={employee.bankName} />
          <GridRow label="Account Number" value={employee.accountNumber} />
          <GridRow label="IFSC" value={employee.ifsc} />
        </Section>

        <Section title="📄 Documents">
          {employee.document ? (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-gray-500 font-medium truncate max-w-[150px]">{typeof employee.document === 'string' ? employee.document : employee.document.name}</span>
              <a href={getDocumentSrc(employee.document)} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                View PDF
              </a>
            </div>
          ) : (
            <p className="text-gray-500 italic mt-1">No document uploaded.</p>
          )}
        </Section>

      </div>
    </div>
  </div>
);


const EditEmployeeModal = ({ employee, setEmployee, onSave, onClose }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">

    <div className="bg-white rounded-xl shadow-xl w-[95%] max-w-3xl p-4 overflow-y-auto max-h-[90vh]">

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
      >
        {/* ===== Header ===== */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-4">

          {/* Profile */}
          <div className="flex flex-col items-center">
            {employee.profilePic ? (
              <img
                src={getImageSrc(employee.profilePic)}
                alt={employee.fullName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border object-cover"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border flex items-center justify-center text-gray-400 text-xs">
                No Image
              </div>
            )}

            <label className="mt-2 cursor-pointer bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600">
              Change Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setEmployee({
                        ...employee,
                        profilePic: file,
                        profilePicBase64: reader.result,
                      });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </label>
          </div>

          {/* Name */}
          <div className="text-center sm:text-left flex-1">
            <h3 className="text-lg sm:text-xl font-bold">
              {employee.fullName}
            </h3>
            <p className="text-gray-500 text-xs">
              Edit Employee Details
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 bg-gray-400 text-white rounded text-xs hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </div>

        {/* ===== Form Sections ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">

          <Section title="👤 Personal Details">
            <InputRow label="Email" value={employee.email}
              onChange={(val) => setEmployee({ ...employee, email: val })} />
            <InputRow label="Phone" value={employee.phone}
              onChange={(val) => setEmployee({ ...employee, phone: val })} />
            <InputRow label="Gender" value={employee.gender}
              onChange={(val) => setEmployee({ ...employee, gender: val })} />
            <InputRow label="DOB" type="date" value={formatDate(employee.dob)}
              onChange={(val) => setEmployee({ ...employee, dob: val })} />
            <InputRow label="City" value={employee.city}
              onChange={(val) => setEmployee({ ...employee, city: val })} />
            <InputRow label="State" value={employee.state}
              onChange={(val) => setEmployee({ ...employee, state: val })} />
            <InputRow label="Street" value={employee.street}
              onChange={(val) => setEmployee({ ...employee, street: val })} />
          </Section>

          <Section title="🎓 Education Details">
            <InputRow label="Qualification" value={employee.qualification}
              onChange={(val) => setEmployee({ ...employee, qualification: val })} />
            <InputRow label="University" value={employee.university}
              onChange={(val) => setEmployee({ ...employee, university: val })} />
            <InputRow label="Passing Year" type="date" value={formatDate(employee.passingYear)}
              onChange={(val) => setEmployee({ ...employee, passingYear: val })} />
          </Section>

          <Section title="💼 Employment Details">
            <InputRow label="Employee ID" value={employee.employeeId}
              onChange={(val) => setEmployee({ ...employee, employeeId: val })} />
            <InputRow label="Username" value={employee.username}
              onChange={(val) => setEmployee({ ...employee, username: val })} />
            <InputRow label="Designation" value={employee.designation}
              onChange={(val) => setEmployee({ ...employee, designation: val })} />
            <InputRow label="Department" value={employee.department}
              onChange={(val) => setEmployee({ ...employee, department: val })} />
            <InputRow label="Joining Date" type="date" value={formatDate(employee.joinDate)}
              onChange={(val) => setEmployee({ ...employee, joinDate: val })} />
            <InputRow label="Password" type="password"
              value={employee.password || ""}
              onChange={(val) => setEmployee({ ...employee, password: val })} />
          </Section>

          <Section title="🏦 Bank Details">
            <InputRow label="Bank Name" value={employee.bankName}
              onChange={(val) => setEmployee({ ...employee, bankName: val })} />
            <InputRow label="Account Number" value={employee.accountNumber}
              onChange={(val) => setEmployee({ ...employee, accountNumber: val })} />
            <InputRow label="IFSC" value={employee.ifsc}
              onChange={(val) => setEmployee({ ...employee, ifsc: val })} />
          </Section>

          <Section title="📄 Documents">
            <div className="flex flex-col gap-2 mt-2">
              {employee.document && (
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-gray-500 truncate max-w-[150px]">{typeof employee.document === 'string' ? employee.document : employee.document.name}</span>
                  <a href={getDocumentSrc(employee.document)} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    View
                  </a>
                </div>
              )}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) setEmployee({ ...employee, document: file });
                }}
                className="text-xs"
              />
            </div>
          </Section>

        </div>
      </form>
    </div>
  </div>
);




const DeleteEmployeeModal = ({ employee, onConfirm, onClose }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
    <div className="bg-white rounded-xl shadow-xl w-[90%] max-w-sm p-4">

      <h3 className="text-sm font-bold mb-2">
        Delete {employee.fullName}?
      </h3>

      <p className="text-gray-600 text-xs mb-4">
        Are you sure you want to delete this employee? This action cannot be undone.
      </p>

      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-3 py-1 bg-gray-400 text-white rounded text-xs hover:bg-gray-500"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
);


// ================= COMMON =================
const Section = ({ title, children }) => (
  <div>
    <h4 className="text-xs font-semibold text-gray-700 mb-1 border-b pb-1">
      {title}
    </h4>
    <div className="space-y-1">{children}</div>
  </div>
);


const GridRow = ({ label, value }) => {
  let displayValue = value;

  if (label !== "Password") {
    if (value instanceof Date) displayValue = value.toLocaleDateString();
    else if (typeof value === "string" && !isNaN(Date.parse(value)))
      displayValue = new Date(value).toLocaleDateString();
  }

  return (
    <div className="flex justify-between border-b border-gray-100 py-1 text-xs">
      <span className="text-gray-600">{label}:</span>
      <span className="font-semibold text-gray-900">
        {displayValue || "N/A"}
      </span>
    </div>
  );
};


const InputRow = ({
  label,
  value,
  onChange,
  type = "text",
  autoComplete = "off",
}) => (
  <div className="flex flex-col md:flex-row justify-between items-center py-1 border-b border-gray-100 gap-2">
    <label className="text-gray-600 font-medium w-full md:w-1/3">
      {label}:
    </label>
    <input
      type={type}
      value={value || ""}
      autoComplete={autoComplete}
      onChange={(e) => onChange(e.target.value)}
      className="w-full md:w-2/3 border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>
);

export default ManageEmployees;
