import React, { useState, useEffect } from "react";
import { FaBuilding, FaTasks } from "react-icons/fa";
import { FaChevronDown } from "react-icons/fa";

const AddPlaza = () => {
  const [formData, setFormData] = useState({
    plazaName: "",
    projectId: "", // ✅ store project _id
  });

  const [projects, setProjects] = useState([]);

  // Fetch projects
  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch projects");
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.projectId) return alert("Select a project!");

    const payload = {
      plazaName: formData.plazaName,
      projectId: formData.projectId,
      employees: [],
    };

   try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL}/plazas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) throw new Error("Failed to add plaza");
      const data = await res.json();
      alert(`Plaza "${data.plazaName}" added successfully`);
      setFormData({ plazaName: "", projectId: "" });
    } catch (err) {
      console.error(err);
      alert("Failed to add plaza");
    }
  };

return (
  <div className="w-full min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
    
    <div className="bg-white shadow-sm rounded-2xl border border-slate-100 w-full max-w-3xl mx-auto p-10 border border-gray-200">
      
      <div className="w-full bg-white px-6 py-5 mb-6 shadow-sm rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 opacity-50 pointer-events-none"></div>
        <div className="z-10 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">➕ Add Plaza</h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <InputField
          label="Plaza Name"
          name="plazaName"
          value={formData.plazaName}
          onChange={handleChange}
          placeholder="Enter plaza name"
          icon={<FaBuilding className="text-gray-400 text-sm" />}
          required
        />

        <SelectField
          label="Project"
          name="projectId"
          value={formData.projectId}
          onChange={handleChange}
          icon={<FaTasks className="text-gray-400 text-sm" />}
          options={projects.map((p) => ({
            label: `${p.projectName} (${p.piuName}, ${p.location})`,
            value: p._id,
          }))}
        />

        <div className="sm:col-span-2 text-center mt-2">
          <button
            type="submit"
            className="px-5 py-2 bg-slate-800 text-white rounded text-xs sm:text-sm font-semibold hover:bg-slate-700 transition"
          >
            Add Plaza
          </button>
        </div>
      </form>
    </div>
  </div>
);

};

// Input Field
const InputField = ({ label, name, value, onChange, placeholder, icon }) => (
  <div>
    <label className="block mb-1 font-semibold text-xs text-slate-700">
      {label}
    </label>

    <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white focus-within:border-gray-800 focus-within:ring-1 focus-within:ring-gray-800/20 transition">
      {icon}
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="ml-2 w-full outline-none bg-transparent"
      />
    </div>
  </div>
);


// Select Field
const SelectField = ({ label, name, value, onChange, icon, options }) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (opt) => {
    onChange({ target: { name, value: opt.value } });
    setOpen(false);
  };

  return (
    <div className="relative">
      
      <label className="block mb-1 font-semibold text-xs text-slate-700">
        {label}
      </label>

      <div
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between 
                   border border-gray-300 rounded-lg 
                   px-3 py-2 cursor-pointer 
                   text-xs bg-white 
                   hover:border-gray-500 transition"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span>
            {options.find((o) => o.value === value)?.label || "Select Project"}
          </span>
        </div>

        <FaChevronDown 
          className={`text-slate-500 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`} 
        />
      </div>

      {open && (
        <ul
          className="absolute bg-white border border-gray-200 
                     rounded-lg w-full mt-1 z-10 
                     max-h-40 overflow-y-auto 
                     shadow-lg text-xs"
        >
          {options.map((opt) => (
            <li
              key={opt.value}
              className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => handleSelect(opt)}
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AddPlaza;
