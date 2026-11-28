import { useState, useEffect } from "react";
import { FaCalendarAlt, FaRegClock, FaPen } from "react-icons/fa";
import axios from "axios";
import Swal from "sweetalert2";

const ApplyLeave = ({ refreshLeaves }) => {
  const [formData, setFormData] = useState({
    startDate: "",
    endDate: "",
    numberOfDays: "",
    reason: "",
  });
  const [attachment, setAttachment] = useState(null);

  const [user, setUser] = useState({});

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser({
          id: payload.id,
          username: payload.username,
          fullName: payload.fullName,
        });
      } catch (err) {
        console.error("Failed to parse token:", err);
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === "startDate" || name === "endDate") {
      const start = name === "startDate" ? value : formData.startDate;
      const end = name === "endDate" ? value : formData.endDate;
      if (start && end) {
        const diffTime = Math.abs(new Date(end) - new Date(start));
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setFormData((prev) => ({ ...prev, numberOfDays: diffDays }));
      } else {
        setFormData((prev) => ({ ...prev, numberOfDays: "" }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (let key in formData) {
      if (!formData[key].toString().trim()) {
        Swal.fire({
          icon: "warning",
          title: "Required Field",
          text: `Please enter ${key}!`,
          confirmButtonColor: "#3b82f6",
        });
        return;
      }
    }

    if (!user.id) {
      Swal.fire({
        icon: "error",
        title: "Session Expired",
        text: "User session expired. Please login again.",
        confirmButtonColor: "#ef4444",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token");
      
      const submitData = new FormData();
      submitData.append("startDate", formData.startDate);
      submitData.append("endDate", formData.endDate);
      submitData.append("numberOfDays", formData.numberOfDays);
      submitData.append("reason", formData.reason);
      submitData.append("appliedBy", user.id);
      submitData.append("username", user.username);
      submitData.append("fullName", user.fullName);
      
      if (attachment) {
        submitData.append("attachment", attachment);
      }

      await axios.post(`${import.meta.env.VITE_API_URL}/leaves/apply`, submitData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" 
        },
      });

      Swal.fire({
        icon: "success",
        title: "Leave Applied! ✅",
        text: "Your leave application has been submitted successfully.",
        confirmButtonColor: "#10b981",
      });
      setFormData({ startDate: "", endDate: "", numberOfDays: "", reason: "" });
      setAttachment(null);
      if (refreshLeaves) refreshLeaves();
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Submission Error",
        text: err?.response?.data?.message || "Failed to submit leave application",
        confirmButtonColor: "#ef4444",
      });
    }
  };


return (
  <div className="w-full min-h-screen bg-slate-50 p-3 sm:p-6 lg:p-8">
    
    <div className="bg-white shadow-sm rounded-2xl border border-slate-100 w-full max-w-4xl mx-auto p-4 sm:p-8">

      <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
        <div className="z-10 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Apply Leave
        <span className="block w-12 h-0.5 bg-slate-800 mx-auto mt-2 rounded-full"></span></h1>
        </div>
      </div>

      <form 
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
        onSubmit={handleSubmit}
      >
        <InputField
          label="Start Date"
          name="startDate"
          type="date"
          value={formData.startDate}
          onChange={handleChange}
          icon={<FaCalendarAlt className="text-gray-400 mr-2 text-sm" />}
          required
        />

        <InputField
          label="End Date"
          name="endDate"
          type="date"
          value={formData.endDate}
          onChange={handleChange}
          icon={<FaCalendarAlt className="text-gray-400 mr-2 text-sm" />}
          required
        />

        <InputField
          label="Number of Days"
          name="numberOfDays"
          type="number"
          value={formData.numberOfDays}
          onChange={handleChange}
          icon={<FaRegClock className="text-gray-400 mr-2 text-sm" />}
          placeholder="Auto"
          readOnly
        />

        {/* Reason */}
        <div className="sm:col-span-2">
          <label className="block text-slate-700 font-semibold mb-1 text-sm">
            Reason for Leave
          </label>

          <div className="flex items-start border border-gray-300 rounded-lg px-2 py-1.5 bg-white">
            <FaPen className="text-gray-400 mt-2 mr-2 text-sm" />
            <textarea
              name="reason"
              placeholder="Reason..."
              value={formData.reason}
              onChange={handleChange}
              className="w-full text-sm text-slate-800 bg-transparent outline-none resize-none h-20"
              required
            />
          </div>
        </div>

        {/* Attachment */}
        <div className="sm:col-span-2">
          <label className="block text-slate-700 font-semibold mb-1 text-sm">
            Attachment Document (Optional)
          </label>
          <input
            type="file"
            onChange={(e) => setAttachment(e.target.files[0])}
            className="w-full text-sm text-slate-800 bg-white border border-gray-300 rounded-lg px-3 py-2 outline-none font-medium file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gray-100 file:text-slate-700 hover:file:bg-gray-200 transition-colors"
          />
        </div>

        {/* Button */}
        <div className="sm:col-span-2 text-center mt-2">
          <button
            type="submit"
            className="w-full sm:w-2/3 py-2 text-sm font-bold text-white rounded-lg
                       bg-slate-800 hover:bg-slate-700 transition"
          >
            Apply Leave
          </button>
        </div>
      </form>
    </div>
  </div>
);

};

const InputField = ({ label, name, type, value, onChange, icon, placeholder, readOnly, required }) => (
  <div>
    <label className="block text-slate-700 font-semibold mb-1 text-sm">
      {label}
    </label>

    <div className="flex items-center border border-gray-300 rounded-lg px-2 py-1.5 bg-white">
      {icon}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        required={required}
        className="w-full text-sm text-slate-800 bg-transparent outline-none font-medium"
      />
    </div>
  </div>
);

export default ApplyLeave;
