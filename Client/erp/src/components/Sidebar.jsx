import React, { useState, useEffect } from "react";
import Header from "./Header";
import mitLogo from "../assets/mitlogo.png";

import {
  FaBars,
  FaTimes,
  FaTachometerAlt,
  FaProjectDiagram,
  FaUsers,
  FaBug,
  FaUserShield,
  FaHardHat,
  FaLandmark,
  FaChartBar,
  FaChevronDown,
  FaClipboardList,
  FaFileExport,
  FaMoon,
  FaSun,
  FaListAlt,
  FaPlus,
  FaEdit,
  FaUserPlus,
  FaUserCog,
  FaTasks,
  FaClock,
  FaBuilding,
  FaMoneyCheckAlt, FaMoneyBillWave,
  FaCalendarAlt, FaPhoneAlt,
} from "react-icons/fa";

import AddAdmin from "./pages/AddAdmin";
import AllAdmins from "./pages/AllAdmins";
import ManageAdmin from "./pages/ManageAdmins";
import Departments from "./pages/Departments";
import AddProject from "./pages/AddProject";
import ManageProjects from "./pages/ManageProjects";
import AddPlaza from "./pages/AddPlaza";
import AllPlaza from "./pages/AllPlaza";
import AddEmployee from "./pages/AddEmployees";
import AllEmployees from "./pages/AllEmployees";
import ManageEmployees from "./pages/ManageEmployees";
import AddRoles from "./pages/AddRoles";
import AllRoles from "./pages/AllRoles";
import AllEngineers from "./pages/AllEngineers";
import ManageIssues from "./pages/ManageIssues";
import AdminAttendance from "./pages/AdminAttendance";
import ExportAttendance from "./pages/ExportAttendance";
import AdminLeave from "./pages/AdminLeave";
import Dashboard from "./pages/Dashboard";
import ReportScheduler from "./pages/ReportScheduler";

import CreateIssue from "./employees/CreateIssue";
import TrackIssues from "./employees/TrackIssue";
import AllIssues from "./pages/AllIssues";
import MarkAttendance from "./employees/MarkAttendance";
import ApplyLeave from "./employees/ApplyLeave";
import CallLeave from "./employees/CallLeave";
import PayrollForm from "./pages/PayrollForm";
import AllPayroll from "./pages/AllPayroll";
import MyPayroll from "./employees/MyPayroll";
import EmployeeDashboard from "./employees/EmployeeDashboard";
import MyExpenses from "./employees/MyExpenses";
import ManageExpenses from "./pages/ManageExpenses";

import ManageTasks from "./pages/ManageTasks";
import MyTasks from "./employees/MyTasks";


const Sidebar = () => {
  const [records, setRecords] = useState([]);
  const [payrollData, setPayrollData] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [createdIssues, setCreatedIssues] = useState([]);
  const [roles, setRoles] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [collapsed, setCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [lightMode, setLightMode] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard"); // Track selected page
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Expanded state for mobile or desktop (stable, no jumping width on hover)
  const isExpanded = isMobileOpen || !collapsed;

  // Helper to map pages to their parent submenu
  const getSubmenuForPage = (page) => {
    switch (page) {
      case "Create Issue":
      case "Track Issue":
      case "Manage Issue":
      case "All Issues":
        return "issue";
      case "Mark Attendance":
      case "Attendance Management":
      case "Export Attendance":
        return "attendance";
      case "Apply Leave":
      case "Call Leave":
        return "leave";
      case "Add Project":
      case "Manage Projects":
        return "projects";
      case "All Admins":
      case "Add Admin":
      case "Manage Admins":
        return "admin";
      case "Add Payroll":
      case "All Payrolls":
        return "payroll";
      case "Add Employee":
      case "All Employees":
      case "Manage Employees":
        return "employees";
      case "Add Plaza":
      case "All Plaza":
        return "plaza";
      case "Add Role":
      case "Roles":
        return "roles";
      default:
        return null;
    }
  };

  // Sync openSubmenu when activePage changes
  useEffect(() => {
    const parentMenu = getSubmenuForPage(activePage);
    if (parentMenu) {
      setOpenSubmenu(parentMenu);
    }
  }, [activePage]);

  const handleNavMouseLeave = () => {
    setOpenSubmenu(getSubmenuForPage(activePage));
  };

  // Close mobile drawer on page selection
  const handlePageChange = (page) => {
    setActivePage(page);
    setIsMobileOpen(false);
  };

  // Prevent background scrolling on mobile when drawer is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  // Dual login: userType from localStorage
  const [userType, setUserType] = useState("employee"); // default employee
  useEffect(() => {
    const type = localStorage.getItem("userType") || "employee";
    setUserType(type);
  }, []);

  // Fetch employees to keep shared state synced across pages
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/employees`);
        if (!res.ok) throw new Error("Failed to fetch employees");
        const data = await res.json();
        if (Array.isArray(data)) {
          setEmployees(data);
        }
      } catch (err) {
        console.error("Sidebar fetchEmployees error:", err);
      }
    };
    fetchEmployees();
  }, []);

  const toggleSidebar = () => setCollapsed(!collapsed);
  const toggleSubmenu = (menu) =>
    setOpenSubmenu(openSubmenu === menu ? null : menu);
  const toggleMode = () => setLightMode(!lightMode);

  const renderContent = () => {
    return (
      <main className="flex-1 min-h-screen overflow-y-auto transition-all duration-300 w-full pt-[72px] pb-6">
        {/* Dashboard */}



        {/* Admin-only pages */}
        {userType === "admin" && (
          <>
            {activePage === "Dashboard" && (
              userType === "admin" ? <Dashboard /> : <Dashboard />
            )}
            {activePage === "Add Admin" && (
              <AddAdmin admins={admins} setAdmins={setAdmins} />
            )}
            {activePage === "All Admins" && (
              <AllAdmins admins={admins} />
            )}
            {activePage === "Manage Admins" && (
              <ManageAdmin admins={admins} setAdmins={setAdmins} />
            )}
            {activePage === "Departments" && (
              <Departments />
            )}
            {activePage === "Add Project" && (
              <AddProject projects={projects} setProjects={setProjects} />
            )}
            {activePage === "Manage Projects" && (
              <ManageProjects projects={projects} setProjects={setProjects} />
            )}
            {activePage === "Add Employee" && (
              <AddEmployee employees={employees} setEmployees={setEmployees} />
            )}
            {activePage === "All Employees" && (
              <AllEmployees employees={employees} setEmployees={setEmployees} />
            )}
            {activePage === "Manage Employees" && (
              <ManageEmployees employees={employees} setEmployees={setEmployees} />
            )}
            {activePage === "Add Plaza" && (
              <AddPlaza projects={projects} />
            )}
            {activePage === "All Plaza" && (
              <AllPlaza projects={projects} />
            )}
            {activePage === "Add Role" && (
              <AddRoles setRoles={setRoles} />
            )}
            {activePage === "Roles" && (
              <AllRoles roles={roles} />
            )}
            {activePage === "AllEngineers" && (
              <AllEngineers />
            )}
            {activePage === "Manage Issue" && (
              <ManageIssues />
            )}
            {activePage === "All Issues" && (
              <AllIssues />
            )}
            {activePage === "Attendance Management" && (
              <AdminAttendance />
            )}
            {activePage === "Export Attendance" && (
              <ExportAttendance />
            )}
            {activePage === "Leaves" && (
              <AdminLeave />
            )}{activePage === "Add Payroll" && (
              <PayrollForm records={records} setRecords={setRecords} />
            )}
            {activePage === "All Payrolls" && (
              <AllPayroll records={records} />
            )}{activePage === "ReportScheduler" && (
              <ReportScheduler />
            )}{activePage === "Manage Expenses" && (
              <ManageExpenses />
            )}{activePage === "Manage Tasks" && (
              <ManageTasks />
            )}
          </>
        )}

        {/* ✅ Employee-only pages */}
        {userType === "employee" && (
          <>
            {activePage === "Create Issue" && (
              <CreateIssue createdIssues={createdIssues} setCreatedIssues={setCreatedIssues} />
            )}
            {activePage === "Track Issue" && (
              <TrackIssues createdIssues={createdIssues} />
            )}
            {activePage === "Mark Attendance" && (
              <MarkAttendance />
            )}
            {activePage === "Apply Leave" && (
              <ApplyLeave leaves={leaves} setLeaves={setLeaves} />

            )}
            {activePage === "Call Leave" && (
              <CallLeave leaves={leaves} setLeaves={setLeaves} />
            )}{activePage === "Payrolls" && (
              <MyPayroll />
            )}{activePage === "My Expenses" && (
              <MyExpenses />
            )}{activePage === "My Tasks" && (
              <MyTasks />
            )}{activePage === "Dashboard" && (
              userType === "admin" ? <Dashboard /> : <EmployeeDashboard setActivePage={handlePageChange} />
            )}
          </>
        )}

        {/* 🚫 Access denied fallback (only for unknown role) */}
        {userType !== "admin" &&
          userType !== "employee" &&
          activePage !== "Dashboard" && (
            <h1 className="text-2xl font-bold text-red-500">🚫 Access Denied</h1>
          )}
      </main>
    );
  };

  return (
    <div className="flex relative w-full min-h-screen">
      {/* Header */}
      <Header
        onLogout={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("role");
          localStorage.removeItem("userId");
          localStorage.removeItem("userType");
          localStorage.removeItem("currentUser");
          window.location.href = import.meta.env.BASE_URL;
        }}
        isSidebarOpen={!collapsed}
        lightMode={lightMode}
        toggleMode={toggleMode}
      />
      {/* Mobile Hamburger Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className={`md:hidden fixed top-3 left-4 z-50 p-2 rounded-xl transition-all ${
          lightMode 
            ? "text-gray-800 bg-white/90 border border-slate-200 shadow-md" 
            : "text-white bg-slate-900/90 border border-slate-700 shadow-md"
        } backdrop-blur-md`}
        title="Open Navigation Menu"
      >
        <FaBars className="text-2xl" />
      </button>

      {/* ✅ Sidebar Drawer (Fixed stable width - does NOT expand on hover) */}
      <div
        className={`fixed top-0 left-0 h-full z-50 transition-all duration-300 ease-in-out shadow-2xl flex flex-col justify-between
        ${lightMode
            ? "bg-white text-gray-800 border-r border-slate-200"
            : "bg-[#0f172a] text-white border-r border-slate-800"
          }
        w-72 max-w-[85vw] ${collapsed ? "md:w-20" : "md:w-64"} md:max-w-none
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}
      >
        {/* Logo & Mobile Close Button */}
        <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} px-3.5 h-[72px] border-b ${lightMode ? 'border-slate-200 bg-slate-50/50' : 'border-slate-800/60 bg-slate-900/40'}`}>
          <div 
            className="flex items-center gap-2.5 overflow-hidden cursor-pointer"
            onClick={() => handlePageChange("Dashboard")}
            title="MahakalInfra Esolution Pvt. Ltd."
          >
            <img
              src={mitLogo}
              alt="MahakalInfra Logo"
              className={`${collapsed ? 'w-10 h-10' : 'h-10 max-h-11 w-auto'} object-contain bg-white rounded-xl p-1 shadow-md border border-slate-200/60 drop-shadow-sm transition-all duration-300 hover:scale-105 shrink-0`}
            />
            {isExpanded && (
              <div className="flex flex-col min-w-0">
                <span className={`font-black text-sm tracking-tight truncate leading-tight ${lightMode ? 'text-slate-800' : 'text-white'}`}>
                  MahakalInfra
                </span>
                <span className={`text-[10px] font-semibold tracking-wider uppercase truncate ${lightMode ? 'text-blue-600' : 'text-blue-400'}`}>
                  Esolution Pvt. Ltd.
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition active:scale-95 shrink-0 ml-auto"
            title="Close Menu"
          >
            <FaTimes className="text-lg" />
          </button>
        </div>


        {/* Scrollable Menu */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <ul className="space-y-1 p-2" onMouseLeave={handleNavMouseLeave}>
            {/* ✅ Employee Menus */}
            {userType === "employee" && (
              <>
                {/* Dashboard */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("Dashboard")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "Dashboard"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaTachometerAlt className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 text-[14px] font-semibold tracking-wide truncate">
                        Dashboard
                      </span>
                    )}
                  </button>
                </li>

                {/* 🐞 Issue Section */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("issue")}
                >
                  <button
                    onClick={() => toggleSubmenu("issue")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "issue"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaBug className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Issue
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "issue" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "issue" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Create Issue")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Create Issue"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Create Issue</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Track Issue")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Track Issue"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Track Issue</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "issue" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Issue
                      </div>
                      <button
                        onClick={() => handlePageChange("Create Issue")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Create Issue"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Create Issue</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Track Issue")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Track Issue"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Track Issue</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* 👥 Attendance Section */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("attendance")}
                >
                  <button
                    onClick={() => toggleSubmenu("attendance")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "attendance"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaUsers className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Attendance
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "attendance" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "attendance" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Mark Attendance")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Mark Attendance"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Mark Attendance</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "attendance" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Attendance
                      </div>
                      <button
                        onClick={() => handlePageChange("Mark Attendance")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Mark Attendance"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Mark Attendance</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* 🗓️ Leave Section */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("leave")}
                >
                  <button
                    onClick={() => toggleSubmenu("leave")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "leave"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaCalendarAlt className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Leave
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "leave" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "leave" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Apply Leave")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Apply Leave"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Apply Leave</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Call Leave")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Call Leave"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPhoneAlt className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Leave Status</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "leave" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Leave
                      </div>
                      <button
                        onClick={() => handlePageChange("Apply Leave")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Apply Leave"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Apply Leave</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Call Leave")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Call Leave"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPhoneAlt className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Leave Status</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* 💰 Payroll Section */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("Payrolls")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "Payrolls"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaMoneyCheckAlt className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                        Payroll
                      </span>
                    )}
                  </button>
                </li>

                {/* 💵 Expense Section */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("My Expenses")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "My Expenses"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaMoneyBillWave className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                        Expenses
                      </span>
                    )}
                  </button>
                </li>

                {/* 📝 Tasks Section */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("My Tasks")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "My Tasks"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaTasks className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                        My Tasks
                      </span>
                    )}
                  </button>
                </li>
              </>
            )}

            {/* Admin menus only */}
            {userType === "admin" && (
              <>
                {/* Dashboard */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("Dashboard")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "Dashboard"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaTachometerAlt className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 text-[14px] font-semibold tracking-wide truncate">
                        Dashboard
                      </span>
                    )}
                  </button>
                </li>

                {/* Projects */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("projects")}
                >
                  <button
                    onClick={() => toggleSubmenu("projects")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "projects"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaProjectDiagram className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Projects
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "projects" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "projects" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Add Project")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Add Project"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Add Project</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Manage Projects")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Manage Projects"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaEdit className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Manage Projects</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "projects" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Projects
                      </div>
                      <button
                        onClick={() => handlePageChange("Add Project")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Add Project"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Add Project</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Manage Projects")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Manage Projects"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaEdit className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Manage Projects</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* Admin */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("admin")}
                >
                  <button
                    onClick={() => toggleSubmenu("admin")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group overflow-hidden ${
                      openSubmenu === "admin"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaUsers className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Admin
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "admin" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "admin" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("All Admins")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "All Admins"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaUsers className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">All Admins</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Add Admin")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Add Admin"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaUserPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Add Admin</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Manage Admins")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Manage Admins"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaUserCog className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Manage Admins</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "admin" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Admin
                      </div>
                      <button
                        onClick={() => handlePageChange("All Admins")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "All Admins"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaUsers className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">All Admins</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Add Admin")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Add Admin"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaUserPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Add Admin</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Manage Admins")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Manage Admins"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaUserCog className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Manage Admins</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* Attendance */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("attendance")}
                >
                  <button
                    onClick={() => toggleSubmenu("attendance")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "attendance"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaUsers className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Attendance
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "attendance" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "attendance" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Attendance Management")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Attendance Management"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaClipboardList className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Attendance Management</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Export Attendance")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Export Attendance"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaFileExport className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Export Attendance</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "attendance" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Attendance
                      </div>
                      <button
                        onClick={() => handlePageChange("Attendance Management")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Attendance Management"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaClipboardList className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Attendance Management</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Export Attendance")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Export Attendance"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaFileExport className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Export Attendance</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* Payroll */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("payroll")}
                >
                  <button
                    onClick={() => toggleSubmenu("payroll")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "payroll"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaMoneyCheckAlt className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Payroll
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "payroll" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "payroll" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Add Payroll")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Add Payroll"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Add Payroll</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Payrolls")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "All Payrolls"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">All Payrolls</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "payroll" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Payroll
                      </div>
                      <button
                        onClick={() => handlePageChange("Add Payroll")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Add Payroll"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Add Payroll</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Payrolls")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "All Payrolls"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">All Payrolls</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* 💵 Expense Management Section */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("Manage Expenses")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "Manage Expenses"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaMoneyBillWave className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                        Expenses
                      </span>
                    )}
                  </button>
                </li>

                {/* 📋 Manage Tasks Section */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("Manage Tasks")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "Manage Tasks"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaTasks className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                        Tasks
                      </span>
                    )}
                  </button>
                </li>

                {/* Departments */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("Departments")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "Departments"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaBuilding className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 text-[14px] font-semibold tracking-wide truncate">
                        Departments
                      </span>
                    )}
                  </button>
                </li>

                {/* Employees */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("employees")}
                >
                  <button
                    onClick={() => toggleSubmenu("employees")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "employees"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaHardHat className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Employees
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "employees" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "employees" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Add Employee")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Add Employee"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaUserPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Add Employee</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Employees")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "All Employees"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaUsers className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">All Employees</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Manage Employees")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Manage Employees"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaUserCog className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Manage Employees</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "employees" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Employees
                      </div>
                      <button
                        onClick={() => handlePageChange("Add Employee")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Add Employee"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaUserPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Add Employee</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Employees")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "All Employees"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaUsers className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">All Employees</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Manage Employees")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Manage Employees"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaUserCog className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Manage Employees</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* Plaza */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("plaza")}
                >
                  <button
                    onClick={() => toggleSubmenu("plaza")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "plaza"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaLandmark className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Plaza
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "plaza" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "plaza" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Add Plaza")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Add Plaza"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Add Plaza</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Plaza")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "All Plaza"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">All Plaza</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "plaza" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Plaza
                      </div>
                      <button
                        onClick={() => handlePageChange("Add Plaza")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Add Plaza"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Add Plaza</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Plaza")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "All Plaza"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">All Plaza</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* Roles */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("roles")}
                >
                  <button
                    onClick={() => toggleSubmenu("roles")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "roles"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaUserShield className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Roles
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "roles" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "roles" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Add Role")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Add Role"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Add Role</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Roles")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Roles"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Roles</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "roles" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Roles
                      </div>
                      <button
                        onClick={() => handlePageChange("Add Role")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Add Role"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaPlus className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Add Role</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("Roles")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Roles"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Roles</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* Issues */}
                <li
                  className="relative"
                  onMouseEnter={() => setOpenSubmenu("issue")}
                >
                  <button
                    onClick={() => toggleSubmenu("issue")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      openSubmenu === "issue"
                        ? lightMode ? "bg-slate-100 text-slate-900 border-slate-200 shadow-sm" : "bg-slate-800/60 text-white border-slate-700/60 shadow-sm"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaBug className="text-lg shrink-0" />
                    {isExpanded && (
                      <>
                        <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                          Issue
                        </span>
                        <FaChevronDown
                          className={`ml-auto transition-transform duration-200 text-xs text-slate-400 ${
                            openSubmenu === "issue" ? "rotate-180 text-white" : ""
                          }`}
                        />
                      </>
                    )}
                  </button>
                  {openSubmenu === "issue" && isExpanded && (
                    <div className="pl-3 pr-1 my-1 space-y-0.5 border-l-2 border-slate-700/60 ml-5 transition-all duration-200">
                      <button
                        onClick={() => handlePageChange("Manage Issue")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "Manage Issue"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaTasks className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">Manage Issue</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Issues")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 group whitespace-nowrap overflow-hidden hover:translate-x-1 ${
                          activePage === "All Issues"
                            ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-blue-600/25 text-blue-400 border-blue-500/40 shadow-sm"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900 border-transparent" : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent hover:border-slate-700/40"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 group-hover:text-slate-200 shrink-0" />
                        <span className="truncate">All Issues</span>
                      </button>
                    </div>
                  )}
                  {openSubmenu === "issue" && !isExpanded && (
                    <div className={`hidden md:block absolute left-full top-0 ml-2 w-48 rounded-xl shadow-2xl border p-2 space-y-1 z-50 ${
                      lightMode ? "bg-white border-slate-200 text-slate-800 shadow-slate-300/50" : "bg-[#0f172a] border-slate-700 text-white shadow-black/80"
                    }`}>
                      <div className={`px-2 py-1 text-xs font-bold uppercase tracking-wider border-b mb-1 ${lightMode ? "text-slate-500 border-slate-100" : "text-slate-400 border-slate-800"}`}>
                        Issue
                      </div>
                      <button
                        onClick={() => handlePageChange("Manage Issue")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "Manage Issue"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaTasks className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">Manage Issue</span>
                      </button>
                      <button
                        onClick={() => handlePageChange("All Issues")}
                        className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                          activePage === "All Issues"
                            ? lightMode ? "bg-blue-50 text-blue-700" : "bg-blue-600/25 text-blue-400"
                            : lightMode ? "text-slate-600 hover:bg-slate-100 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <FaListAlt className="mr-2 text-xs text-slate-400 shrink-0" />
                        <span className="truncate">All Issues</span>
                      </button>
                    </div>
                  )}
                </li>

                {/* Leaves Only */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("Leaves")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "Leaves"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 shadow-sm font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaCalendarAlt className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 flex-1 text-left text-[14px] font-semibold tracking-wide truncate">
                        Leaves
                      </span>
                    )}
                  </button>
                </li>

                {/* All Engineers */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("AllEngineers")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "AllEngineers"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaUsers className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 text-[14px] font-semibold tracking-wide truncate">
                        All Engineers
                      </span>
                    )}
                  </button>
                </li>

                {/* Report Scheduler */}
                <li onMouseEnter={() => setOpenSubmenu(null)}>
                  <button
                    onClick={() => handlePageChange("ReportScheduler")}
                    className={`flex items-center w-full px-3 py-2 rounded-xl border transition-all duration-200 group ${
                      activePage === "ReportScheduler"
                        ? lightMode ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm font-semibold" : "bg-blue-600/20 text-blue-400 border-blue-500/40 font-semibold"
                        : lightMode ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-0.5 border-transparent" : "text-slate-300 hover:bg-slate-800/60 hover:text-white hover:translate-x-0.5 border-transparent"
                    }`}
                  >
                    <FaClock className="text-lg shrink-0" />
                    {isExpanded && (
                      <span className="ml-3 text-[14px] font-semibold tracking-wide truncate">
                        Report Scheduler
                      </span>
                    )}
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>

        {/* Light/Dark Mode Toggle */}
        {/* <div className="absolute bottom-23 left-1/2 -translate-x-1/2">
          <button
            onClick={toggleMode}
            className={`p-2 rounded-full text-2xl shadow-md transition-transform transform hover:scale-110
              ${lightMode ? "bg-black text-white hover:bg-gray-800" : "bg-white text-black hover:bg-gray-200"}`}
          >
            {lightMode ? <FaMoon /> : <FaSun />}
          </button>
        </div> */}

        {/* Footer */}
        <div className="border-t border-slate-700 p-3 text-center relative z-10">
          {isExpanded && (
            <>
              <p className="text-slate-400 text-[11px] leading-tight">
                Powered By
              </p>
              <strong className="text-slate-200 text-[12px] font-semibold leading-tight">
                MahakalInfra Esolution Private Limited
              </strong>
            </>
          )}
        </div>
      </div>

      {/* ✅ Mobile Overlay */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        ></div>
      )}

      <button
        onClick={toggleSidebar}
        className={`hidden md:flex items-center justify-center
    fixed top-[20px] z-50
    transition-all duration-300 ease-in-out
    ${collapsed ? "left-[95px]" : "left-[275px]"}
    ${lightMode
            ? "text-gray-800 hover:text-black"
            : "text-gray-300 hover:text-white"
          }
  `}
      >
        <FaBars className="text-2xl" />
      </button>


      {/* ✅ Main Content */}
      <div
        className={`flex-1 transition-all duration-300 w-full ${collapsed ? "md:ml-20" : "md:ml-64"
          } `}
      >
        {renderContent()}
      </div>
    </div>
  );
};

export default Sidebar;


