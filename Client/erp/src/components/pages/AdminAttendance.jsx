import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { FaCalendarAlt, FaEye, FaCheck, FaTimes, FaCamera, FaUserCheck, FaMapMarkerAlt } from "react-icons/fa";
import Swal from "sweetalert2";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { getImageSrc } from "../../utils/imageHelper";

const AdminAttendance = () => {
  const [user, setUser] = useState("");
  const [status, setStatus] = useState("Present");
  const [markDate, setMarkDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [enlargedPhoto, setEnlargedPhoto] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  const getLocationLink = (loc) => {
    if (!loc || !loc.lat || !loc.lng) return null;
    return (
      <a 
        href={`https://maps.google.com/?q=${loc.lat},${loc.lng}`} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="text-blue-600 hover:text-blue-800 underline ml-1.5 text-xs inline-flex items-center gap-0.5"
      >
        <span>🗺️ Map</span>
      </a>
    );
  };

  // ✅ Fetch employees
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/employees`);
        setEmployees(res.data);
      } catch (err) {
        console.error("Error fetching employees:", err);
        Swal.fire("Error", "Failed to load employees", "error");
      }
    };
    fetchEmployees();
  }, []);

  // ✅ Fetch attendance (based on selected date)
  const fetchAttendance = async (selectedDate = markDate) => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/attendance?date=${selectedDate}`
      );
      setRecords(res.data.reverse());
    } catch (err) {
      console.error("Error fetching attendance:", err);
    }
  };

  // ✅ Load today's attendance by default
  useEffect(() => {
    fetchAttendance();
  }, []);

  // ✅ Pagination
  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentRecords = records.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(records.length / recordsPerPage) || 1;
  const handleNext = () =>
    currentPage < totalPages && setCurrentPage(currentPage + 1);
  const handlePrev = () =>
    currentPage > 1 && setCurrentPage(currentPage - 1);

  // ✅ Mark Attendance manually by admin
  const handleMarkAttendance = async () => {
    if (!user) {
      Swal.fire("Error", "Please select a user", "error");
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const markedBy = currentUser?.username || "Admin";

    const newRecord = {
      fullName: user,
      status,
      markedBy,
      date: new Date(markDate).toISOString(),
    };

    try {
      await axios.post(
        `${import.meta.env.VITE_API_URL}/attendance`,
        newRecord,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      
      Swal.fire("Success", `${user} attendance marked as ${status}`, "success");
      setUser("");
      setStatus("Present");

      // Refresh records
      fetchAttendance(markDate);
    } catch (err) {
      Swal.fire("Error", err?.response?.data?.message || err.message, "error");
    }
  };

  // ✅ Update status
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await axios.patch(
        `${import.meta.env.VITE_API_URL}/attendance/${id}`,
        { status: newStatus },
        { headers: { "Content-Type": "application/json" } }
      );

      setRecords((prev) =>
        prev.map((rec) =>
          rec._id === id
            ? { ...rec, status: newStatus, updatedAt: res.data.updatedAt }
            : rec
        )
      );

      Swal.fire({
        icon: "success",
        title: "Updated!",
        text: `Status changed to ${newStatus}`,
        timer: 1500,
        showConfirmButton: false,
      });

      setSelectedRecord(null);
    } catch (err) {
      console.error("Update Error:", err);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: err?.response?.data?.message || "Network Error",
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Present": return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Absent": return "bg-rose-100 text-rose-800 border-rose-200";
      case "On Leave": return "bg-amber-100 text-amber-800 border-amber-200";
      case "WFH": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 p-3 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="w-full bg-white px-5 sm:px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
        <div className="z-10 text-center sm:text-left">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2 justify-center sm:justify-start">
            <span>📅 Attendance Management</span>
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1 font-medium">
            Review face-verified records, timestamps & location coordinates
          </p>
        </div>
      </div>

      {/* Mark Attendance Section */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-100 mb-6">
        <h2 className="text-base sm:text-lg font-bold text-slate-800 mb-4">
          Admin Manual Attendance Entry
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 items-end">
          {/* Select User */}
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Select User</label>
            <select
              value={user}
              onChange={(e) => setUser(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
            >
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp.fullName || emp.username}>
                  {emp.fullName || emp.username} {emp.email ? `(${emp.email})` : ""}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
            >
              <option>Present</option>
              <option>Absent</option>
              <option>On Leave</option>
              <option>WFH</option>
            </select>
          </div>

          {/* Date */}
          <div className="flex flex-col">
            <label className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-1">Date</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaCalendarAlt className="text-slate-400 text-xs" />
              </div>
              <input
                type="date"
                value={markDate}
                onChange={(e) => {
                  setMarkDate(e.target.value);
                  fetchAttendance(e.target.value);
                }}
                className="pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleMarkAttendance}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-md transition-colors h-[42px] cursor-pointer"
          >
            Mark Attendance
          </button>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <h3 className="font-bold text-slate-800 text-sm sm:text-base">
              Attendance Records ({records.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Date: {format(new Date(markDate), "dd MMMM yyyy")}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-900 text-white text-xs sm:text-sm uppercase tracking-wider">
                <th className="p-3.5 font-bold">Face Photo</th>
                <th className="p-3.5 font-bold">Full Name</th>
                <th className="p-3.5 font-bold">Status</th>
                <th className="p-3.5 font-bold">Check-In</th>
                <th className="p-3.5 font-bold">Check-Out</th>
                <th className="p-3.5 font-bold">Marked By</th>
                <th className="p-3.5 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-slate-400 text-sm">
                    No attendance records found for this date.
                  </td>
                </tr>
              ) : (
                currentRecords.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-50/80 transition text-xs sm:text-sm">
                    {/* Face Photo Column */}
                    <td className="p-3.5">
                      {rec.checkInPhoto ? (
                        <div
                          onClick={() => setSelectedRecord(rec)}
                          className="relative w-11 h-11 rounded-2xl overflow-hidden border-2 border-emerald-500/80 shadow-xs cursor-pointer hover:scale-105 transition-transform group shrink-0"
                          title="Click to view face photo"
                        >
                          <img
                            src={getImageSrc(rec.checkInPhoto)}
                            alt={rec.fullName}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                            <FaEye className="text-white text-xs" />
                          </div>
                          <span className="absolute bottom-0 right-0 bg-emerald-600 text-white text-[8px] px-1 rounded-tl-md font-bold">
                            ✓
                          </span>
                        </div>
                      ) : (
                        <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200 text-slate-400 flex items-center justify-center text-xs font-bold shrink-0">
                          {rec.fullName ? rec.fullName.charAt(0).toUpperCase() : "?"}
                        </div>
                      )}
                    </td>

                    {/* Full Name */}
                    <td className="p-3.5 font-bold text-slate-800">
                      {rec.fullName}
                    </td>

                    {/* Status Badge */}
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(rec.status)}`}>
                        {rec.status}
                      </span>
                    </td>

                    {/* Check In */}
                    <td className="p-3.5 text-slate-700">
                      <div className="flex flex-col">
                        <span className="font-semibold font-mono text-xs">
                          {rec.checkInTime ? format(new Date(rec.checkInTime), "hh:mm a") : "—"}
                        </span>
                        {rec.checkInLocation?.lat && rec.checkInLocation?.lng ? (
                          <div className="mt-0.5">
                            {getLocationLink(rec.checkInLocation)}
                          </div>
                        ) : null}
                      </div>
                    </td>

                    {/* Check Out */}
                    <td className="p-3.5 text-slate-700">
                      <div className="flex flex-col">
                        <span className="font-semibold font-mono text-xs">
                          {rec.checkOutTime ? format(new Date(rec.checkOutTime), "hh:mm a") : "—"}
                        </span>
                        {rec.checkOutLocation?.lat && rec.checkOutLocation?.lng ? (
                          <div className="mt-0.5">
                            {getLocationLink(rec.checkOutLocation)}
                          </div>
                        ) : null}
                      </div>
                    </td>

                    {/* Marked By */}
                    <td className="p-3.5 text-slate-500 font-medium">
                      {rec.markedBy || "Self"}
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedRecord(rec)}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs transition flex items-center gap-1 mx-auto"
                        title="View Face & Attendance Details"
                      >
                        <FaEye size={12} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {records.length > recordsPerPage && (
        <div className="flex justify-center items-center mt-6 space-x-2">
          <button
            onClick={handlePrev}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              currentPage === 1 
                ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
            }`}
          >
            Previous
          </button>
          <span className="text-xs text-slate-500 font-bold px-3">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={handleNext}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
              currentPage === totalPages
                ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
            }`}
          >
            Next
          </button>
        </div>
      )}

      {/* View/Edit Modal with Face Capture Preview */}
      <AnimatePresence>
        {selectedRecord && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md"
            onClick={() => setSelectedRecord(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-slate-900 to-indigo-950 text-white">
                <div className="flex items-center gap-2">
                  <FaUserCheck className="text-blue-400" />
                  <h3 className="text-base sm:text-lg font-bold">Attendance & Face Details</h3>
                </div>
                <button onClick={() => setSelectedRecord(null)} className="text-slate-300 hover:text-white font-bold text-xl leading-none">&times;</button>
              </div>
              
              <div className="p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto">
                {/* Face Capture Showcase */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <FaCamera className="text-blue-600" />
                    <span>Captured Face Verification Photos</span>
                  </p>

                  <div className="flex items-center justify-center gap-6">
                    {/* Check In Photo */}
                    <div className="flex flex-col items-center">
                      {selectedRecord.checkInPhoto ? (
                        <div 
                          onClick={() => setEnlargedPhoto(getImageSrc(selectedRecord.checkInPhoto))}
                          className="w-28 h-28 rounded-2xl overflow-hidden border-3 border-emerald-500 shadow-md cursor-pointer hover:scale-105 transition"
                          title="Click to zoom photo"
                        >
                          <img
                            src={getImageSrc(selectedRecord.checkInPhoto)}
                            alt="Check In Face"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-28 h-28 rounded-2xl bg-slate-200 border border-slate-300 flex flex-col items-center justify-center text-slate-400 text-xs p-2 text-center">
                          <span>No Check-In Photo</span>
                        </div>
                      )}
                      <span className="text-[11px] font-bold text-emerald-700 mt-1.5 bg-emerald-100/70 px-2.5 py-0.5 rounded-full border border-emerald-300/60">
                        Check-In Face
                      </span>
                    </div>

                    {/* Check Out Photo */}
                    <div className="flex flex-col items-center">
                      {selectedRecord.checkOutPhoto ? (
                        <div 
                          onClick={() => setEnlargedPhoto(getImageSrc(selectedRecord.checkOutPhoto))}
                          className="w-28 h-28 rounded-2xl overflow-hidden border-3 border-indigo-500 shadow-md cursor-pointer hover:scale-105 transition"
                          title="Click to zoom photo"
                        >
                          <img
                            src={getImageSrc(selectedRecord.checkOutPhoto)}
                            alt="Check Out Face"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-28 h-28 rounded-2xl bg-slate-200 border border-slate-300 flex flex-col items-center justify-center text-slate-400 text-xs p-2 text-center">
                          <span>{selectedRecord.checkOutTime ? "No Check-Out Photo" : "Pending Check-Out"}</span>
                        </div>
                      )}
                      <span className="text-[11px] font-bold text-indigo-700 mt-1.5 bg-indigo-100/70 px-2.5 py-0.5 rounded-full border border-indigo-300/60">
                        Check-Out Face
                      </span>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 bg-white p-3.5 rounded-2xl border border-slate-100 text-xs">
                  <div>
                    <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Employee</p>
                    <p className="text-slate-800 font-extrabold text-sm mt-0.5">{selectedRecord.fullName}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Date</p>
                    <p className="text-slate-800 font-extrabold text-sm mt-0.5">
                      {format(new Date(selectedRecord.date), "dd MMMM yyyy")}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Marked By</p>
                    <p className="text-slate-700 font-bold mt-0.5">{selectedRecord.markedBy || "Self"}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Status</p>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-xs mt-0.5 border ${getStatusColor(selectedRecord.status)}`}>
                      {selectedRecord.status}
                    </span>
                  </div>
                </div>

                {/* Check In / Out Time & Location */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">Check-In Time:</span>
                      <span className="text-xs font-mono font-bold text-slate-800">
                        {selectedRecord.checkInTime ? format(new Date(selectedRecord.checkInTime), "hh:mm:ss a") : "N/A"}
                      </span>
                    </div>
                    {selectedRecord.checkInLocation && (
                      <div className="mt-1 text-[11px] text-slate-600 flex items-center justify-between">
                        <span className="truncate mr-2">📍 {selectedRecord.checkInLocation.address || "Address recorded"}</span>
                        {getLocationLink(selectedRecord.checkInLocation)}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-200/60 pt-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">Check-Out Time:</span>
                      <span className="text-xs font-mono font-bold text-slate-800">
                        {selectedRecord.checkOutTime ? format(new Date(selectedRecord.checkOutTime), "hh:mm:ss a") : "N/A"}
                      </span>
                    </div>
                    {selectedRecord.checkOutLocation && (
                      <div className="mt-1 text-[11px] text-slate-600 flex items-center justify-between">
                        <span className="truncate mr-2">📍 {selectedRecord.checkOutLocation.address || "Address recorded"}</span>
                        {getLocationLink(selectedRecord.checkOutLocation)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Change Status Dropdown */}
                <div>
                  <label className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1 block">
                    Update Attendance Status
                  </label>
                  <select
                    value={selectedRecord.status}
                    onChange={(e) =>
                      setSelectedRecord((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    <option>Present</option>
                    <option>Absent</option>
                    <option>On Leave</option>
                    <option>WFH</option>
                  </select>
                </div>

                {/* Footer Controls */}
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(selectedRecord._id, selectedRecord.status)}
                    className="px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-500/20 transition cursor-pointer"
                  >
                    Save Status
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Enlarged Photo Modal */}
      {enlargedPhoto && (
        <div 
          onClick={() => setEnlargedPhoto(null)}
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg cursor-pointer"
        >
          <div className="relative max-w-sm sm:max-w-md w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/20 p-2 shadow-2xl">
            <img src={enlargedPhoto} alt="Full Face View" className="w-full h-auto rounded-2xl object-contain" />
            <p className="text-center text-white text-xs font-bold py-2">Click anywhere to close</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAttendance;
