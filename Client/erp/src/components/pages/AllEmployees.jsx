import React, { useState, useEffect } from "react";
import { FaEye, FaUsers, FaUserTie, FaBuilding, FaIdBadge } from "react-icons/fa";
import { getImageSrc, getDocumentSrc } from "../../utils/imageHelper";

const AllEmployees = ({ employees: propEmployees, setEmployees: propSetEmployees }) => {
  const [employees, setEmployees] = useState(propEmployees && propEmployees.length > 0 ? propEmployees : []);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const employeesPerPage = 10;

  const [filters, setFilters] = useState({ fullName: "", department: "", designation: "" });
  const [summary, setSummary] = useState({ total: 0, departments: 0, distinctDesignations: 0 });

  // Sync with propEmployees if provided
  useEffect(() => {
    if (propEmployees && propEmployees.length > 0) {
      setEmployees(propEmployees);
    }
  }, [propEmployees]);

  // ✅ Fetch employees from backend
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/employees`);
        if (!res.ok) throw new Error("Failed to fetch employees");
        const data = await res.json();
        if (Array.isArray(data)) {
          setEmployees(data);
          if (propSetEmployees) propSetEmployees(data);
        }
      } catch (error) {
        console.error("Error fetching employees:", error);
      }
    };
    fetchEmployees();
  }, []);

  useEffect(() => {
    if (employees.length > 0) {
      setSummary({
        total: employees.length,
        departments: new Set(employees.map(e => e.department).filter(Boolean)).size,
        distinctDesignations: new Set(employees.map(e => e.designation).filter(Boolean)).size,
      });
    }
  }, [employees]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredEmployees = employees.filter((emp) => {
    return (
      (filters.fullName === "" || emp.fullName?.toLowerCase().includes(filters.fullName.toLowerCase())) &&
      (filters.department === "" || emp.department?.toLowerCase().includes(filters.department.toLowerCase())) &&
      (filters.designation === "" || emp.designation?.toLowerCase().includes(filters.designation.toLowerCase()))
    );
  });

  const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);
  const indexOfLastEmployee = currentPage * employeesPerPage;
  const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirstEmployee, indexOfLastEmployee);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  // Update employee photo (converted to Base64 so it persists 100% in MongoDB across deploys)
  const handlePhotoChange = async (file, empId) => {
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result;

        const res = await fetch(`${import.meta.env.VITE_API_URL}/employees/${empId}/photo`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profilePic: base64Data, profilePicBase64: base64Data }),
        });

        if (!res.ok) throw new Error("Failed to upload photo");

        const updatedEmployee = await res.json();

        setEmployees((prev) =>
          prev.map((emp) => (emp._id === updatedEmployee._id ? updatedEmployee : emp))
        );
        if (propSetEmployees) {
          propSetEmployees((prev) =>
            prev.map((emp) => (emp._id === updatedEmployee._id ? updatedEmployee : emp))
          );
        }
        setSelectedEmployee(updatedEmployee);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      alert("❌ Failed to update photo");
    }
  };

  const handleToggleStatus = async (empId) => {
    if (!window.confirm("Are you sure you want to change this employee's access status?")) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/employees/${empId}/toggle-status`, {
        method: "PATCH",
      });

      if (!res.ok) throw new Error("Failed to toggle status");

      const data = await res.json();
      
      setEmployees((prev) =>
        prev.map((emp) => (emp._id === empId ? { ...emp, isActive: data.isActive } : emp))
      );
      
      if (selectedEmployee && selectedEmployee._id === empId) {
        setSelectedEmployee({ ...selectedEmployee, isActive: data.isActive });
      }
    } catch (error) {
      console.error(error);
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
            <FaUsers className="text-blue-600" /> All Employees
          </h1>
        </div>
        <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
          <p className="text-slate-500 text-sm font-medium">Directory of all registered employees</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        <SummaryCard title="Total Employees" count={summary.total} icon={<FaUserTie size={24} />} colorClass="text-blue-600" />
        <SummaryCard title="Departments" count={summary.departments} icon={<FaBuilding size={24} />} colorClass="text-emerald-600" />
        <SummaryCard title="Unique Designations" count={summary.distinctDesignations} icon={<FaIdBadge size={24} />} colorClass="text-indigo-600" />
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
            name="designation" 
            placeholder="Search Designation" 
            value={filters.designation} 
            onChange={handleFilterChange} 
            className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {filteredEmployees.length === 0 ? (
          <p className="p-8 text-center text-slate-500 text-sm">
            No employees found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-300 rounded-lg overflow-hidden text-sm">
              <thead>
                <tr className="bg-slate-900 text-white text-sm sm:text-base">
                  <th className="p-3 text-left">Profile</th>
                  <th className="p-3 text-left">Full Name</th>
                  <th className="p-3 text-left hidden sm:table-cell">Email</th>
                  <th className="p-3 text-left hidden sm:table-cell">Phone</th>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 text-left hidden sm:table-cell">Designation</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-center">View</th>
                </tr>
              </thead>

              <tbody>
                {currentEmployees.map((emp) => (
                  <tr
                    key={emp._id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm"
                  >
                    <td className="p-3">
                      {emp.profilePic ? (
                        <img
                          src={getImageSrc(emp.profilePic)}
                          alt={emp.fullName}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-sm"
                          onError={(e) => {
                            e.target.style.display = "none";
                            if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = "flex";
                          }}
                        />
                      ) : null}
                      <div
                        className="w-10 h-10 rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400 font-semibold text-xs shadow-sm"
                        style={{ display: emp.profilePic ? "none" : "flex" }}
                      >
                        {emp.fullName?.charAt(0).toUpperCase() || "U"}
                      </div>
                    </td>

                    <td className="p-3 font-semibold whitespace-nowrap">{emp.fullName}</td>
                    <td className="p-3 hidden sm:table-cell text-slate-600">{emp.email}</td>
                    <td className="p-3 hidden md:table-cell whitespace-nowrap">{emp.phone}</td>
                    <td className="p-3 font-medium whitespace-nowrap">{emp.department}</td>
                    <td className="p-3 hidden sm:table-cell text-slate-600">{emp.designation}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${emp.isActive !== false ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {emp.isActive !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedEmployee(emp)}
                        className="text-blue-600 hover:text-blue-800 transition bg-blue-50 p-1.5 rounded-lg"
                      >
                        <FaEye size={18} />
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

      {/* ================= MODAL ================= */}
      {selectedEmployee && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl p-6 overflow-y-auto max-h-[90vh]">
            
            {/* Top Section */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-6 pb-6 border-b border-slate-100">
              <div className="flex flex-col items-center">
                {selectedEmployee.profilePic ? (
                  <img
                    src={getImageSrc(selectedEmployee.profilePic)}
                    className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover"
                    onError={(e) => {
                      e.target.style.display = "none";
                      if (e.target.nextElementSibling) e.target.nextElementSibling.style.display = "flex";
                    }}
                  />
                ) : null}
                <div
                  className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-2xl"
                  style={{ display: selectedEmployee.profilePic ? "none" : "flex" }}
                >
                  {selectedEmployee.fullName?.charAt(0).toUpperCase() || "U"}
                </div>

                <label className="mt-3 cursor-pointer bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold px-3 py-1.5 rounded-md text-xs transition">
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) handlePhotoChange(file, selectedEmployee._id);
                    }}
                  />
                </label>
              </div>

              <div className="flex-1 text-center sm:text-left pt-2">
                <h3 className="text-2xl font-bold text-slate-800">
                  {selectedEmployee.fullName}
                </h3>
                <p className="text-slate-500 font-medium mt-1 text-sm">
                  {selectedEmployee.designation} • {selectedEmployee.department}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 justify-center sm:justify-start items-center">
                  <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold">ID: {selectedEmployee.employeeId}</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${selectedEmployee.isActive !== false ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {selectedEmployee.isActive !== false ? "Active" : "Inactive"}
                  </span>
                  <button 
                    onClick={() => handleToggleStatus(selectedEmployee._id)}
                    className="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-full text-xs font-semibold transition cursor-pointer"
                  >
                    Toggle Access
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSelectedEmployee(null)}
                className="absolute top-4 right-4 sm:relative sm:top-0 sm:right-0 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-sm transition"
              >
                Close
              </button>
            </div>

            {/* Details Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">

              <Section title="👤 Personal Details">
                <GridRow label="Email" value={selectedEmployee.email} />
                <GridRow label="Phone" value={selectedEmployee.phone} />
                <GridRow label="Gender" value={selectedEmployee.gender} />
                <GridRow label="DOB" value={selectedEmployee.dob} />
                <GridRow label="City" value={selectedEmployee.city} />
                <GridRow label="State" value={selectedEmployee.state} />
                <GridRow label="Street" value={selectedEmployee.street} />
              </Section>

              <Section title="🎓 Education Details">
                <GridRow label="Qualification" value={selectedEmployee.qualification} />
                <GridRow label="University" value={selectedEmployee.university} />
                <GridRow label="Passing Year" value={selectedEmployee.passingYear} />
              </Section>

              <Section title="💼 Employment Details">
                <GridRow label="Employee ID" value={selectedEmployee.employeeId} />
                <GridRow label="Username" value={selectedEmployee.username} />
                <GridRow label="Designation" value={selectedEmployee.designation} />
                <GridRow label="Department" value={selectedEmployee.department} />
                <GridRow label="Joining Date" value={selectedEmployee.joinDate} />
                <GridRow label="Password" value={selectedEmployee.password} isSensitive />
              </Section>

              <Section title="🏦 Bank Details">
                <GridRow label="Bank Name" value={selectedEmployee.bankName} />
                <GridRow label="Account Number" value={selectedEmployee.accountNumber} />
                <GridRow label="IFSC" value={selectedEmployee.ifsc} />
              </Section>

              <Section title="📄 Documents">
                {selectedEmployee.document ? (
                  <div className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-medium truncate max-w-[150px]">
                      {typeof selectedEmployee.document === 'string' ? selectedEmployee.document : selectedEmployee.document.name}
                    </span>
                    <a 
                      href={getDocumentSrc(selectedEmployee.document)} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      View PDF
                    </a>
                  </div>
                ) : (
                  <p className="text-slate-500 italic text-xs mt-1">No document uploaded.</p>
                )}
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
  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
    <h4 className="text-sm font-bold text-slate-800 mb-3 pb-2 border-b border-slate-200 flex items-center">
      {title}
    </h4>
    <div className="space-y-2">{children}</div>
  </div>
);

// Label + Value row
const GridRow = ({ label, value, isSensitive }) => {
  let displayValue = value;

  if (!isSensitive) {
    if (value instanceof Date) displayValue = value.toLocaleDateString();
    else if (typeof value === "string" && !isNaN(Date.parse(value)))
      displayValue = new Date(value).toLocaleDateString();
  } else if (isSensitive && value) {
    displayValue = "••••••••";
  }

  return (
    <div className="flex justify-between py-1">
      <span className="text-slate-500 font-medium">{label}:</span>
      <span className="font-semibold text-slate-800 text-right max-w-[60%] break-words">
        {displayValue || "N/A"}
      </span>
    </div>
  );
};

export default AllEmployees;
