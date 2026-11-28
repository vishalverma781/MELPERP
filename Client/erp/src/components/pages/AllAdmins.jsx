import React, { useState, useEffect } from "react";
import { FaEye, FaUsers, FaUserShield, FaUserTie, FaUserCheck } from "react-icons/fa";

const AllAdmins = () => {
  const [admins, setAdmins] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [message, setMessage] = useState(null);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const adminsPerPage = 10;

  const [filters, setFilters] = useState({ firstName: "", username: "", city: "" });
  const [summary, setSummary] = useState({ total: 0, superAdmins: 0, normalAdmins: 0, active: 0 });

  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/admins`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 403) {
        setAdmins([]);
        setMessage({ type: "error", text: "🚫 You are not authorized to view admins!" });
        return;
      }

      const data = await res.json();

      if (Array.isArray(data)) {
        setAdmins(data);

        // ✅ Set currentAdmin in localStorage (assume token stores logged-in admin _id)
        const payload = JSON.parse(atob(token.split(".")[1])); // JWT decode
        const loggedInAdminId = payload._id; // change if different
        const currentAdmin = data.find(admin => admin._id === loggedInAdminId);
        if (currentAdmin) {
          localStorage.setItem(
            "currentAdmin",
            JSON.stringify({
              _id: currentAdmin._id,
              fullName: `${currentAdmin.firstName} ${currentAdmin.lastName}`,
              position: currentAdmin.position || "Admin",
            })
          );
        }
      } else {
        console.error("Admins data is not an array:", data);
        setAdmins([]);
        setMessage({ type: "error", text: "⚠ Unexpected data received from server" });
      }
    } catch (err) {
      console.error(err);
      setAdmins([]);
      setMessage({ type: "error", text: "❌ Failed to fetch admins" });
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    if (admins.length > 0) {
      setSummary({ 
        total: admins.length, 
        superAdmins: admins.filter(a => a.position === "Super Admin").length, 
        normalAdmins: admins.filter(a => a.position !== "Super Admin").length, 
        active: admins.length 
      });
    }
  }, [admins]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setCurrentPage(1);
  };

  const filteredAdmins = admins.filter((admin) => {
    return (
      (filters.firstName === "" || admin.firstName?.toLowerCase().includes(filters.firstName.toLowerCase())) &&
      (filters.username === "" || admin.username?.toLowerCase().includes(filters.username.toLowerCase())) &&
      (filters.city === "" || admin.address?.city?.toLowerCase().includes(filters.city.toLowerCase()))
    );
  });

  const totalPages = Math.ceil(filteredAdmins.length / adminsPerPage);
  const indexOfLastAdmin = currentPage * adminsPerPage;
  const indexOfFirstAdmin = indexOfLastAdmin - adminsPerPage;
  const currentAdmins = filteredAdmins.slice(indexOfFirstAdmin, indexOfLastAdmin);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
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

    {/* Top Message */}
    {message && (
      <div
        className={`fixed top-5 left-1/2 -translate-x-1/2 px-5 py-2 rounded-lg shadow-lg text-white text-sm font-semibold z-50 ${
          message.type === "error" ? "bg-red-500" : "bg-green-500"
        }`}
      >
        {message.text}
      </div>
    )}

    {/* Header */}
    <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
      <div className="z-10 text-center sm:text-left flex items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
          <FaUsers className="text-blue-600" /> All Admins
        </h1>
      </div>
      <div className="z-10 text-center sm:text-left mt-2 sm:mt-0">
        <p className="text-slate-500 text-sm font-medium">Review all admin accounts</p>
      </div>
    </div>

    {/* Summary Cards */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <SummaryCard title="Total Admins" count={summary.total} icon={<FaUsers size={24} />} colorClass="text-blue-600" />
      <SummaryCard title="Super Admins" count={summary.superAdmins} icon={<FaUserShield size={24} />} colorClass="text-emerald-600" />
      <SummaryCard title="Normal Admins" count={summary.normalAdmins} icon={<FaUserTie size={24} />} colorClass="text-indigo-600" />
      <SummaryCard title="Active Accounts" count={summary.active} icon={<FaUserCheck size={24} />} colorClass="text-amber-500" />
    </div>

    {/* Filters */}
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <input 
          type="text" 
          name="firstName" 
          placeholder="Search First Name" 
          value={filters.firstName} 
          onChange={handleFilterChange} 
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
        />
        <input 
          type="text" 
          name="username" 
          placeholder="Search Username" 
          value={filters.username} 
          onChange={handleFilterChange} 
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
        />
        <input 
          type="text" 
          name="city" 
          placeholder="Search City" 
          value={filters.city} 
          onChange={handleFilterChange} 
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
        />
      </div>
    </div>

    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {filteredAdmins.length === 0 ? (
        <p className="p-8 text-center text-slate-500 text-sm">
          No admins found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 rounded-lg overflow-hidden">
            <thead>
              <tr className="bg-slate-900 text-white text-sm sm:text-base">
                <th className="p-3 text-left">First Name</th>
                <th className="p-3 text-left hidden sm:table-cell">Username</th>
                <th className="p-3 text-left hidden md:table-cell">Email</th>
                <th className="p-3 text-left hidden lg:table-cell">City</th>
                <th className="p-3 text-left hidden lg:table-cell">State</th>
                <th className="p-3 text-left hidden xl:table-cell">Position</th>
                <th className="p-3 text-left hidden xl:table-cell">Home Address</th>
                <th className="p-3 text-center">View</th>
              </tr>
            </thead>

            <tbody>
              {currentAdmins.map((admin) => (
                <tr key={admin._id} className="border-b border-gray-200 hover:bg-gray-50 transition text-xs sm:text-sm">
                  <td className="p-3 font-medium">{admin.firstName}</td>
                  <td className="p-3 hidden sm:table-cell text-blue-600 font-semibold">{admin.username}</td>
                  <td className="p-3 hidden md:table-cell">{admin.email}</td>
                  <td className="p-3 hidden lg:table-cell">{admin.address?.city || "N/A"}</td>
                  <td className="p-3 hidden lg:table-cell">{admin.address?.state || "N/A"}</td>
                  <td className="p-3 hidden xl:table-cell">{admin.position || "N/A"}</td>
                  <td className="p-3 hidden xl:table-cell">{admin.address?.homeAddress || "N/A"}</td>
                  <td className="p-3 text-center">
                    <button onClick={() => setSelectedAdmin(admin)} className="text-green-600 hover:text-green-800">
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
      {filteredAdmins.length > adminsPerPage && (
        <div className="flex justify-center items-center p-4 gap-3 border-t border-slate-100 bg-white">
          <button onClick={handlePrev} disabled={currentPage === 1}
            className={`px-3 py-1 rounded text-xs text-white ${
              currentPage === 1 ? "bg-slate-400" : "bg-blue-600 hover:bg-blue-700"
            }`}>
            Previous
          </button>

          <span className="text-xs text-slate-700 font-medium">
            Page {currentPage} of {totalPages}
          </span>

          <button onClick={handleNext} disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded text-xs text-white ${
              currentPage === totalPages ? "bg-slate-400" : "bg-blue-600 hover:bg-blue-700"
            }`}>
            Next
          </button>
        </div>
      )}
    </div>

    {/* View Modal */}
    {selectedAdmin && (
      <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50 p-3">
        <div className="bg-white p-6 rounded-xl shadow-xl w-[85%] max-w-md">
          <h3 className="text-xl font-bold mb-5 text-center text-gray-900">
            Admin Details
          </h3>

          <div className="space-y-3 text-gray-700 text-sm font-medium">
            <p><span className="font-semibold">First Name:</span> {selectedAdmin.firstName}</p>
            <p><span className="font-semibold">Username:</span> {selectedAdmin.username}</p>
            <p><span className="font-semibold">Email:</span> {selectedAdmin.email}</p>
            <p><span className="font-semibold">City:</span> {selectedAdmin.address?.city || "N/A"}</p>
            <p><span className="font-semibold">State:</span> {selectedAdmin.address?.state || "N/A"}</p>
            <p><span className="font-semibold">Home Address:</span> {selectedAdmin.address?.homeAddress || "N/A"}</p>
            <p><span className="font-semibold">Position:</span> {selectedAdmin.position || "N/A"}</p>
          </div>

          <div className="mt-6 flex justify-center">
            <button onClick={() => setSelectedAdmin(null)}
              className="px-5 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 text-sm font-semibold">
              Close
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);
};

export default AllAdmins;
