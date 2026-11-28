import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FaBug, FaCalendarAlt, FaClock, FaChevronDown } from "react-icons/fa";
import axios from "axios";
import Swal from "sweetalert2";

const CreateIssue = ({ createdIssues, setCreatedIssues }) => {
  const [formData, setFormData] = useState({
    issueType: "",
    description: "",
    date: null,
    time: "",
  });
  const [openDropdown, setOpenDropdown] = useState(false);

  const issueOptions = ["Hardware Issue", "Software Issue", "Other Issue"];

  useEffect(() => {
    if (formData.date) {
      const now = new Date();
      const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setFormData(prev => ({ ...prev, time: timeString }));
    }
  }, [formData.date]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.issueType || !formData.description || !formData.date) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Please fill all required fields!",
        confirmButtonColor: "#3b82f6",
      });
      return;
    }

    try {
      const token = localStorage.getItem("token"); // JWT token from login
       const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/issues`, // ✅ backticks added here
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Add newly created issue to state
      setCreatedIssues(prev => [...prev, response.data]);
      Swal.fire({
        icon: "success",
        title: "Issue Reported! 🐞",
        text: "Your issue has been submitted successfully.",
        confirmButtonColor: "#10b981",
      });
      setFormData({ issueType: "", description: "", date: null, time: "" });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.response?.data?.msg || "Error submitting issue",
        confirmButtonColor: "#ef4444",
      });
    }
  };

return (
  <div className="w-full min-h-screen bg-slate-50 p-3 sm:p-6 lg:p-8">
    
    <div className="bg-white shadow-sm rounded-2xl border border-slate-100 w-full max-w-3xl mx-auto p-4 sm:p-8">

      <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
        <div className="z-10 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Generate Your Issues
        <span className="block w-12 h-0.5 bg-slate-800 mx-auto mt-2 rounded-full"></span></h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">

        <SelectField
          label="Issue Type"
          name="issueType"
          value={formData.issueType}
          onChange={handleChange}
          icon={<FaBug className="text-gray-400 text-sm" />}
          options={issueOptions.map(o => ({ label: o, value: o }))}
          openDropdown={openDropdown}
          setOpenDropdown={setOpenDropdown}
        />

        {/* Description */}
        <div>
          <label className="block text-slate-700 font-medium mb-1 text-sm">
            Issue Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your issue..."
            className="w-full border border-gray-300 rounded-lg px-2 py-1.5 text-sm outline-none"
            required
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-slate-700 font-medium mb-1 text-sm">
            Select Date
          </label>
          <div className="flex items-center border border-gray-300 rounded-lg px-2 bg-white">
            <FaCalendarAlt className="text-gray-400 text-sm mr-2" />
            <DatePicker
              selected={formData.date}
              onChange={date => setFormData(prev => ({ ...prev, date }))}
              placeholderText="DD/MM/YYYY"
              dateFormat="dd/MM/yyyy"
              className="w-full py-1.5 text-sm bg-transparent outline-none cursor-pointer"
              required
            />
          </div>
        </div>

        {/* Time */}
        {formData.time && (
          <div>
            <label className="block text-slate-700 font-medium mb-1 text-sm">
              Time
            </label>
            <div className="flex items-center border border-gray-300 rounded-lg px-2 bg-white">
              <FaClock className="text-gray-400 text-sm mr-2" />
              <input
                type="text"
                value={formData.time}
                readOnly
                className="w-full py-1.5 text-sm bg-transparent outline-none cursor-not-allowed"
              />
            </div>
          </div>
        )}

        {/* Button */}
        <div className="text-center mt-2">
          <button
            type="submit"
            className="w-full sm:w-1/2 py-1.5 text-sm font-semibold 
                       text-white rounded-lg shadow 
                       bg-slate-800 hover:bg-slate-700 transition"
          >
            Submit
          </button>
        </div>

      </form>
    </div>
  </div>
);


};

const SelectField = ({ 
  label, name, value, onChange, icon, 
  options, openDropdown, setOpenDropdown 
}) => {
  const isOpen = openDropdown === name;

  const handleSelect = (opt) => {
    onChange({ target: { name, value: opt.value } });
    setOpenDropdown(null);
  };

  return (
    <div className="relative">
      
      {/* Label */}
      <label className="block text-slate-700 font-medium mb-1 text-sm">
        {label}
      </label>

      {/* Select Box */}
      <div
        onClick={() => setOpenDropdown(isOpen ? null : name)}
        className="flex items-center justify-between 
                   border border-gray-300 rounded-lg 
                   px-3 py-2 bg-white shadow-sm 
                   cursor-pointer 
                   hover:border-gray-500 
                   transition text-sm"
      >
        <div className="flex items-center gap-2 text-slate-700">
          {icon}
          <span className={value ? "font-semibold" : "text-gray-400"}>
            {options.find(o => o.value === value)?.label || `Select ${label}`}
          </span>
        </div>

        <FaChevronDown 
          className={`text-slate-500 text-xs transition-transform duration-200 
                     ${isOpen ? "rotate-180" : ""}`} 
        />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <ul className="absolute z-30 mt-1 w-full 
                       bg-white border border-gray-200 
                       rounded-lg shadow-md 
                       max-h-44 overflow-y-auto text-sm">
          {options.map((opt, idx) => (
            <li
              key={idx}
              onClick={() => handleSelect(opt)}
              className="px-3 py-2 cursor-pointer 
                         hover:bg-gray-100 
                         transition"
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};


export default CreateIssue;
